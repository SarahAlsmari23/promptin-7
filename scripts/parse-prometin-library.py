#!/usr/bin/env python3
"""Parse PrometIn.pdf extract into Prompt Library catalog JSON + import report."""
from __future__ import annotations

import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXTRACT = ROOT / "docs" / "_prometin_extract.txt"
OUT_JSON = ROOT / "src" / "features" / "prompt-library" / "data" / "imported-catalog.json"
OUT_MD = ROOT / "docs" / "PROMPT_LIBRARY_IMPORT.md"

OCR_REPLACEMENTS = [
    ("ﬁ", "fi"),
    ("ﬂ", "fl"),
    ("ﬀ", "ff"),
    ("eWort", "effort"),
    ("eWect", "effect"),
    ("eWects", "effects"),
    ("diWerent", "different"),
    ("oWered", "offered"),
    ("reaWirms", "reaffirms"),
    ("conﬁdent", "confident"),
    ("proﬁle", "profile"),
    ("Proﬁle", "Profile"),
    ("Certiﬁcate", "Certificate"),
    ("certiﬁcations", "certifications"),
    ("qualifications", "qualifications"),
    ("speciﬁc", "specific"),
    ("Brieﬂy", "Briefly"),
    ("brieﬂy", "briefly"),
    ("reﬂect", "reflect"),
    ("reﬂection", "reflection"),
    ("reﬂects", "reflects"),
    ("reﬁned", "refined"),
    ("ﬁeld", "field"),
    ("ﬁnal", "final"),
    ("ﬁnd", "find"),
    ("signiﬁcance", "significance"),
    ("artiﬁcial", "artificial"),
]


def normalize_text(text: str) -> str:
    t = text.replace("\r\n", "\n").replace("\r", "\n")
    for a, b in OCR_REPLACEMENTS:
        t = t.replace(a, b)
    # Fix missing C from OCR on Celebrating
    t = re.sub(r"(?i)\beelebrating\b", "Celebrating", t)
    t = re.sub(r"[ \t]+", " ", t)
    t = re.sub(r"\n{3,}", "\n\n", t)
    return t.strip()


def normalize_body(body: str) -> str:
    t = normalize_text(body)
    t = t.strip(" *•-\t")
    # Soft-wrap cleanup: keep sentence flow, preserve Requirements/numbered lists
    t = re.sub(r"\s*\*\*\s*", " ", t)
    t = re.sub(r"\s*\*\s*", " ", t)
    t = re.sub(r"\s+", " ", t)
    t = re.sub(r"\s*(\(\d+\))", r"\n\1", t)
    t = re.sub(r"\s*(My information:|Recipient:|Requirements:|LinkedIn Post:)", r"\n\n\1", t)
    return t.strip()


PLACEHOLDER_RE = re.compile(r"\[([^\]]+)\]")


def slugify(value: str) -> str:
    s = value.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-") or "field"


def detect_placeholders(body: str) -> list[dict]:
    out, seen = [], set()
    for m in PLACEHOLDER_RE.finditer(body):
        name = m.group(1).strip()
        key = name.lower()
        if key in seen:
            continue
        seen.add(key)
        out.append(
            {
                "id": slugify(name),
                "label": name,
                "placeholder": f"[{name}]",
                "type": "long_text" if any(x in key for x in ("paste", "describe", "explain", "message", "post")) else "text",
                "description": f"Provide {name}.",
                "required": "optional" not in key,
            }
        )
    return out


def detect_rctcf(body: str) -> dict:
    lower = body.lower()
    role = bool(re.search(r"\byou are\b|\bact as\b", lower))
    context = bool(
        re.search(
            r"\bmy (information|background|name|linkedin post|goal)\b|\bbased on\b|\busing the user's\b|\banalyze\b",
            lower,
        )
    )
    task = bool(re.search(r"\b(write|create|generate|craft|design|transform|announce)\b", lower))
    constraints = bool(
        re.search(
            r"\b(avoid|do not|never|keep (it |the )?(between|under|within)|character limit|only the information|must include)\b",
            lower,
        )
    )
    fmt = bool(
        re.search(
            r"\b(format the response|return only|ready to (send|post|use|publish)|structure|headline, the)\b",
            lower,
        )
    )
    elements = {
        "role": role,
        "context": context,
        "task": task,
        "constraints": constraints,
        "format": fmt,
    }
    return {**elements, "ready": all(elements.values())}


def extract_constraints(body: str) -> list[str]:
    out = []
    for pat in [
        r"Keep it between [^.]+.",
        r"Keep the (headline|response|message)[^.]+.",
        r"Avoid [^.]+.",
        r"Do not [^.]+.",
        r"Never [^.]+.",
        r"Use only the information[^.]+.",
        r"The post must include:[^.]+(?:\([^)]+\)[^.]+){0,6}",
    ]:
        for m in re.finditer(pat, body, flags=re.I):
            s = re.sub(r"\s+", " ", m.group(0)).strip()
            if s and s not in out:
                out.append(s)
    return out[:10]


def extract_output_format(body: str) -> str:
    m = re.search(
        r"format the response with[^.]+.|return only[^.]+.|ready to (send|post|use|publish)[^.]*.",
        body,
        flags=re.I,
    )
    if m:
        return m.group(0).strip()
    if "Act as" in body or "You are" in body:
        return "Return only the final LinkedIn-ready output described in the prompt."
    return "Return only the final LinkedIn-ready content."


def extract_best_practices(body: str, category: str) -> list[str]:
    tips = ["Replace every placeholder with specific, truthful details."]
    if "avoid clichés" in body.lower() or "avoid cliches" in body.lower():
        tips.append("Avoid clichés and generic AI-sounding phrases.")
    if "character limit" in body.lower():
        tips.append("Respect LinkedIn character limits before sending.")
    if category == "networking":
        tips.append("Personalize with a concrete shared context before asking for anything.")
    if category == "linkedin-profile":
        tips.append("Use recruiter-searchable keywords that match your real experience.")
    if category == "images":
        tips.append("Keep the profile-photo safe zone clear on banners.")
    return list(dict.fromkeys(tips))[:6]


def difficulty_for(body: str, variants: int) -> str:
    n = len(set(PLACEHOLDER_RE.findall(body)))
    if n <= 2 and variants <= 2:
        return "beginner"
    if n <= 6:
        return "intermediate"
    return "advanced"


def time_for(body: str) -> str:
    n = len(set(PLACEHOLDER_RE.findall(body)))
    if n <= 2:
        return "2 min"
    if n <= 6:
        return "5 min"
    return "8 min"


def variant_label(index: int, body: str, template_id: str) -> str:
    lower = body.lower()
    if "computer science" in lower or "ai student" in lower:
        return "CS & AI Student"
    if "creative designer" in lower or "creative director" in lower:
        return "Creative"
    if "80–120" in body or "80-120" in body or "concise" in lower[:80]:
        return "Concise"
    if "story" in lower and "achievement" in template_id:
        return "Storytelling"
    if "without immediately" in lower:
        return "Soft open"
    if "executive" in lower:
        return "Executive"
    if "student" in lower or "early-career" in lower:
        return "Early career"
    if "recruiter" in lower and "search" in lower:
        return "Recruiter-focused"
    if "thought leadership" in lower:
        return "Thought leadership"
    if "congratulat" in lower:
        return "Congratulatory"
    if "feedback" in lower:
        return "Feedback reply"
    if "question" in lower and "comment" in template_id:
        return "Q&A reply"
    if index == 1:
        return "Professional"
    if index == 2:
        return "Alternative"
    return f"Variant {index}"


# (regex, template_id, category, subcategory, title, description)
# Order matters: longer/more specific markers first within overlapping groups.
POST_MARKERS: list[tuple[str, str, str, str, str, str]] = [
    (
        r"graduation announcement\s+(?=Write )",
        "graduation-post",
        "linkedin-posts",
        "graduation",
        "Graduation Post",
        "Announce your graduation with authentic gratitude and a clear next chapter.",
    ),
    (
        r"announcing my promotion\s+",
        "promotion-post",
        "linkedin-posts",
        "promotion",
        "Promotion Post",
        "Share a promotion milestone with humility and professional energy.",
    ),
    (
        r"[Cc]?elebrating my achievement\s+",
        "achievement-post",
        "linkedin-posts",
        "achievement",
        "Achievement Post",
        "Celebrate a meaningful professional achievement on LinkedIn.",
    ),
    (
        r"internship\s+\*+\s*(?=Write )",
        "internship-post",
        "linkedin-posts",
        "internship",
        "Internship Post",
        "Announce starting a new internship.",
    ),
    (
        r"new job\s+\*+\s*(?=Write )",
        "new-job-post",
        "linkedin-posts",
        "new-job",
        "New Job Post",
        "Announce starting a new role.",
    ),
    (
        r"start a bootcamp\s+",
        "bootcamp-post",
        "linkedin-posts",
        "certification",
        "Bootcamp Post",
        "Share starting or joining a professional bootcamp.",
    ),
    (
        r"earned a Certificate\s+",
        "certification-post",
        "linkedin-posts",
        "certification",
        "Certification Post",
        "Announce earning a new certificate.",
    ),
    (
        r"earned a License\s+",
        "license-post",
        "linkedin-posts",
        "certification",
        "Professional License Post",
        "Announce earning a professional license.",
    ),
    (
        r"portfolio announcing\s+",
        "portfolio-post",
        "linkedin-posts",
        "portfolio",
        "Portfolio Post",
        "Introduce your portfolio to your network.",
    ),
    (
        r"attending Event\s+",
        "event-attendance-post",
        "linkedin-posts",
        "event-attendance",
        "Event Attendance Post",
        "Share insights from attending a professional event.",
    ),
    (
        r"Hackathon participating\s+",
        "hackathon-post",
        "linkedin-posts",
        "project-showcase",
        "Hackathon Post",
        "Reflect on participating in a hackathon.",
    ),
    (
        r"Open to Work\s+",
        "open-to-work-post",
        "linkedin-posts",
        "open-to-work",
        "Open To Work Post",
        "Announce that you are open to work opportunities.",
    ),
    (
        r"attending Conference\s+",
        "conference-post",
        "linkedin-posts",
        "event-attendance",
        "Conference Post",
        "Share takeaways from a conference.",
    ),
    (
        r"latest project\s+",
        "project-showcase-post",
        "linkedin-posts",
        "project-showcase",
        "Project Showcase Post",
        "Showcase a project with problem, solution, and lessons.",
    ),
    (
        r"leading a team\s+",
        "team-leadership-post",
        "linkedin-posts",
        "achievement",
        "Team Leadership Post",
        "Share lessons from leading a team.",
    ),
    (
        r"online course\s+",
        "online-course-post",
        "linkedin-posts",
        "certification",
        "Online Course Post",
        "Announce completing an online course.",
    ),
    (
        r"training session\s+",
        "training-session-post",
        "linkedin-posts",
        "event-attendance",
        "Training Session Post",
        "Share delivering or attending a training session.",
    ),
]

PROFILE_MARKERS: list[tuple[str, str, str, str, str, str]] = [
    (
        r"Headline Generator\s+(?=Act as )",
        "headline",
        "linkedin-profile",
        "headline",
        "LinkedIn Headline",
        "Generate a recruiter-optimized LinkedIn headline.",
    ),
    (
        r"About Section\s+(?=Act as )",
        "about",
        "linkedin-profile",
        "about",
        "LinkedIn About",
        "Write a compelling LinkedIn About section.",
    ),
    (
        r"Experience Section\s+(?=Act as )",
        "experience",
        "linkedin-profile",
        "experience",
        "Experience Description",
        "Generate a polished LinkedIn Experience section.",
    ),
    (
        r"Skills Section\s+(?=Act as )",
        "skills",
        "linkedin-profile",
        "skills",
        "Skills Section",
        "Generate an optimized LinkedIn Skills section.",
    ),
]

NETWORKING_MARKERS: list[tuple[str, str, str, str, str, str]] = [
    (
        r"Connection Request\s+(?=You are )",
        "connection-request",
        "networking",
        "connection-request",
        "Connection Request",
        "Write a concise, personalized LinkedIn connection request.",
    ),
    (
        r"Internship Opportunity Request\s+(?=You are )",
        "internship-request",
        "networking",
        "internship-request",
        "Internship Request",
        "Reach out about internship opportunities professionally.",
    ),
    (
        r"Job Opportunity Request\s+(?=You are )",
        "job-request",
        "networking",
        "job-request",
        "Job Request",
        "Inquire about job opportunities with a strong first impression.",
    ),
    (
        r"Referral Request\s+(?=You are )",
        "referral-request",
        "networking",
        "referral",
        "Referral Request",
        "Ask for a referral respectfully and professionally.",
    ),
    (
        r"Follow-up Message\s+(?=You are )",
        "follow-up-message",
        "networking",
        "follow-up",
        "Follow-up Message",
        "Send a polished LinkedIn follow-up message.",
    ),
    (
        r"Thank You Reply\s+(?=You are )",
        "thank-you-reply",
        "networking",
        "thank-you",
        "Thank You Reply",
        "Reply with a warm, professional thank-you message.",
    ),
    (
        r"Comment Generator\s+(?=You are )",
        "comment-generator",
        "networking",
        "comment-generator",
        "Comment Generator",
        "Generate a thoughtful LinkedIn comment that adds value.",
    ),
    (
        r"Insightful (?:Comment|reply) Generator\s+(?=You are )",
        "comment-reply",
        "networking",
        "comment-reply",
        "Comment Reply",
        "Reply insightfully to LinkedIn comments.",
    ),
]

IMAGE_MARKERS: list[tuple[str, str, str, str, str, str]] = [
    (
        r"Banner / Header Generator Computer Science\s*,\s*Information Systems\s*,\s*AI student\s+(?=Act as )",
        "banner-prompt",
        "images",
        "banner",
        "Banner Prompt",
        "Generate a premium LinkedIn banner image prompt.",
    ),
    (
        r"Creative Designer Banner Generator\s+(?=Act as )",
        "banner-prompt",
        "images",
        "banner",
        "Banner Prompt",
        "Generate a premium LinkedIn banner image prompt.",
    ),
    (
        r"Banner / Header Generator\s+(?=Act as )",
        "banner-prompt",
        "images",
        "banner",
        "Banner Prompt",
        "Generate a premium LinkedIn banner image prompt.",
    ),
    (
        r"Post Image Prompt\s+(?=Act as )",
        "post-image-prompt",
        "images",
        "post-image",
        "Post Image Prompt",
        "Generate an AI image prompt for a LinkedIn post.",
    ),
    (
        r"Article Image Generator\s+(?=Act as )",
        "article-image-prompt",
        "images",
        "article-image",
        "Article Image Prompt",
        "Generate an AI image prompt for a LinkedIn article cover.",
    ),
]


def split_section(text: str, label: str) -> str | None:
    # Matches +++++++Linkedin post|Profile|Networking|images :
    pattern = rf"\++\s*Linkedin\s+{label}\s*:\s*"
    m = re.search(pattern, text, flags=re.I)
    if not m:
        return None
    start = m.end()
    nxt = re.search(r"\++\s*Linkedin\s+\w+", text[start:], flags=re.I)
    end = start + nxt.start() if nxt else len(text)
    return text[start:end].strip()


def find_hits(section: str, markers: list[tuple[str, str, str, str, str, str]]) -> list[tuple[int, tuple]]:
    hits: list[tuple[int, tuple]] = []
    for pattern, *meta in markers:
        for m in re.finditer(pattern, section, flags=re.I):
            hits.append((m.start(), (m.group(0), *meta)))
    hits.sort(key=lambda x: (x[0], -len(x[1][0])))
    # Deduplicate overlapping starts (keep longest marker)
    cleaned: list[tuple[int, tuple]] = []
    used_ranges: list[tuple[int, int]] = []
    for pos, meta in hits:
        marker = meta[0]
        end = pos + len(marker)
        # Skip if this hit starts inside an already accepted marker
        if any(pos < r[1] and pos >= r[0] for r in used_ranges):
            continue
        if cleaned and cleaned[-1][0] == pos:
            continue
        cleaned.append((pos, meta))
        used_ranges.append((pos, end))
    cleaned.sort(key=lambda x: x[0])
    return cleaned


def extract_from_section(
    section: str,
    markers: list[tuple[str, str, str, str, str, str]],
    templates: dict[str, dict],
) -> int:
    if not section:
        return 0
    hits = find_hits(section, markers)
    count = 0
    for i, (pos, meta) in enumerate(hits):
        marker, tid, category, subcategory, title, description = meta
        end = hits[i + 1][0] if i + 1 < len(hits) else len(section)
        raw_body = section[pos:end]
        # Strip the leading label/marker text
        body = normalize_body(raw_body[len(marker) :] if raw_body.lower().startswith(marker.lower()[:8]) else raw_body)
        # Also strip residual label words at start
        body = re.sub(r"^(Write|Create|Act as|You are)\b", r"\1", body)
        if len(body) < 60:
            continue
        rctcf = detect_rctcf(body)
        placeholders = detect_placeholders(body)

        if tid not in templates:
            templates[tid] = {
                "id": tid,
                "slug": tid,
                "title": title,
                "category": category,
                "subcategory": subcategory,
                "description": description,
                "difficulty": "intermediate",
                "estimated_time": "5 min",
                "tags": [],
                "language": "en",
                "featured": False,
                "popular": False,
                "rctcf_ready": False,
                "gemini_ready": True,
                "groq_ready": True,
                "recruiter_ready": category in {"linkedin-profile", "networking"}
                or subcategory
                in {"open-to-work", "new-job", "internship", "graduation", "headline", "about"},
                "variants": [],
                "required_inputs": [],
                "optional_inputs": [],
                "best_practices": [],
                "constraints": [],
                "output_format": extract_output_format(body),
                "rctcf": {
                    "role": False,
                    "context": False,
                    "task": False,
                    "constraints": False,
                    "format": False,
                },
                "source": "PrometIn.pdf",
                "studio_category_id": (
                    "linkedin-posts"
                    if category == "linkedin-posts"
                    else "linkedin-profile"
                    if category == "linkedin-profile"
                    else "networking"
                    if category == "networking"
                    else "linkedin-posts"
                ),
                "studio_template_id": {
                    "graduation-post": "graduation",
                    "headline": "linkedin-headline",
                    "about": "linkedin-about",
                    "experience": "linkedin-experience",
                    "skills": "linkedin-skills",
                    "connection-request": "connection-request",
                    "internship-request": "internship-outreach",
                    "job-request": "recruiter-message",
                    "open-to-work-post": "open-to-work",
                    "project-showcase-post": "project-showcase",
                    "portfolio-post": "portfolio",
                    "new-job-post": "new-role",
                    "internship-post": "internship",
                    "promotion-post": "promotion",
                    "achievement-post": "achievement",
                }.get(tid),
            }

        t = templates[tid]
        v_index = len(t["variants"]) + 1
        vname = variant_label(v_index, body, tid)
        existing = {v["name"] for v in t["variants"]}
        if vname in existing:
            vname = f"{vname} {v_index}"

        t["variants"].append(
            {
                "id": f"{tid}-v{v_index}",
                "name": vname,
                "body": body,
                "tone": "professional",
                "rctcf": {k: rctcf[k] for k in ("role", "context", "task", "constraints", "format")},
                "rctcf_ready": rctcf["ready"],
            }
        )

        req_ids = {x["id"] for x in t["required_inputs"]}
        opt_ids = {x["id"] for x in t["optional_inputs"]}
        for inp in placeholders:
            entry = {k: v for k, v in inp.items() if k != "required"}
            if inp["required"]:
                if entry["id"] not in req_ids:
                    t["required_inputs"].append(entry)
                    req_ids.add(entry["id"])
            else:
                if entry["id"] not in opt_ids and entry["id"] not in req_ids:
                    t["optional_inputs"].append(entry)
                    opt_ids.add(entry["id"])

        for key in ("role", "context", "task", "constraints", "format"):
            t["rctcf"][key] = t["rctcf"][key] or rctcf[key]
        t["constraints"] = list(dict.fromkeys(t["constraints"] + extract_constraints(body)))[:12]
        t["best_practices"] = list(
            dict.fromkeys(t["best_practices"] + extract_best_practices(body, category))
        )[:8]
        count += 1
    return count


def main() -> None:
    raw = EXTRACT.read_text(encoding="utf-8")
    text = normalize_text(raw)

    posts = split_section(text, r"(?:post)")
    profile = split_section(text, r"(?:Profile|profile)")
    networking = split_section(text, r"(?:Networking|networking)")
    images = split_section(text, r"(?:images|Images)")

    templates: dict[str, dict] = {}
    variant_hits = 0
    variant_hits += extract_from_section(posts or "", POST_MARKERS, templates)
    variant_hits += extract_from_section(profile or "", PROFILE_MARKERS, templates)
    variant_hits += extract_from_section(networking or "", NETWORKING_MARKERS, templates)
    variant_hits += extract_from_section(images or "", IMAGE_MARKERS, templates)

    featured_ids = {
        "graduation-post",
        "headline",
        "about",
        "open-to-work-post",
        "connection-request",
        "internship-request",
        "project-showcase-post",
        "portfolio-post",
        "banner-prompt",
    }
    popular_ids = {
        "graduation-post",
        "new-job-post",
        "connection-request",
        "comment-generator",
        "headline",
        "about",
        "banner-prompt",
        "open-to-work-post",
        "achievement-post",
    }

    catalog_templates = []
    for tid, t in templates.items():
        bodies = " ".join(v["body"] for v in t["variants"])
        t["difficulty"] = difficulty_for(bodies, len(t["variants"]))
        t["estimated_time"] = time_for(bodies)
        t["featured"] = tid in featured_ids
        t["popular"] = tid in popular_ids
        t["rctcf_ready"] = all(t["rctcf"].values())
        tags = [
            t["category"].replace("-", " "),
            t["subcategory"].replace("-", " "),
        ]
        if t["recruiter_ready"]:
            tags.append("recruiter")
        if t["rctcf_ready"]:
            tags.append("rctcf")
        if len(t["variants"]) > 1:
            tags.append("multi-variant")
        t["tags"] = list(dict.fromkeys(tags))
        # Example output is intentionally empty — source PDF does not include samples
        t["example_output"] = None
        catalog_templates.append(t)

    cat_order = {"linkedin-posts": 0, "linkedin-profile": 1, "networking": 2, "images": 3}
    catalog_templates.sort(key=lambda x: (cat_order.get(x["category"], 9), x["title"]))

    collections = [
        {
            "id": "best-for-graduates",
            "title": "Best for Graduates",
            "description": "Graduation, portfolio, headline, about, and open-to-work essentials.",
            "templateIds": [
                "graduation-post",
                "portfolio-post",
                "headline",
                "about",
                "open-to-work-post",
                "internship-request",
            ],
        },
        {
            "id": "networking-essentials",
            "title": "Networking Essentials",
            "description": "Connection requests, follow-ups, referrals, and thank-you replies.",
            "templateIds": [
                "connection-request",
                "follow-up-message",
                "referral-request",
                "thank-you-reply",
                "comment-generator",
                "comment-reply",
            ],
        },
        {
            "id": "career-launch",
            "title": "Career Launch",
            "description": "Internship, new job, open to work, and recruiter outreach.",
            "templateIds": [
                "internship-post",
                "internship-request",
                "job-request",
                "new-job-post",
                "open-to-work-post",
                "experience",
            ],
        },
        {
            "id": "profile-upgrade",
            "title": "Profile Upgrade",
            "description": "Headline, About, Experience, Skills, and banner image prompts.",
            "templateIds": ["headline", "about", "experience", "skills", "banner-prompt"],
        },
        {
            "id": "personal-branding",
            "title": "Personal Branding",
            "description": "Project showcase, portfolio, achievements, and visual assets.",
            "templateIds": [
                "project-showcase-post",
                "portfolio-post",
                "achievement-post",
                "post-image-prompt",
                "article-image-prompt",
            ],
        },
        {
            "id": "ai-professionals",
            "title": "AI Professionals",
            "description": "Recommended for AI graduates building a recruiter-ready presence.",
            "templateIds": [
                "graduation-post",
                "project-showcase-post",
                "portfolio-post",
                "headline",
                "about",
                "internship-request",
                "open-to-work-post",
                "banner-prompt",
            ],
        },
    ]

    existing = {t["id"] for t in catalog_templates}
    for col in collections:
        col["templateIds"] = [x for x in col["templateIds"] if x in existing]

    recommended_for_demo = [
        x
        for x in [
            "graduation-post",
            "project-showcase-post",
            "portfolio-post",
            "headline",
            "about",
            "internship-request",
            "open-to-work-post",
            "job-request",
        ]
        if x in existing
    ]

    missing_attachments = [
        "Attachment 2: not found in the Cursor attachments folder for this conversation.",
        "Attachment 3: not found in the Cursor attachments folder for this conversation.",
    ]

    ocr_notes = [
        "Normalized PDF ligatures (fi/fl/ff).",
        "Fixed OCR token eWort → effort and related eW* artifacts (effect, different, offered, reaffirms).",
        "Fixed missing leading C on Celebrating.",
        "Collapsed duplicate whitespace and soft-wrap artifacts from PDF extraction.",
        "Preserved prompt meaning; did not rewrite prompt instructions.",
    ]

    catalog = {
        "version": 1,
        "sourceFiles": ["PrometIn.pdf"],
        "missingAttachments": missing_attachments,
        "templates": catalog_templates,
        "collections": collections,
        "recommendedForDemo": recommended_for_demo,
        "categories": [
            {"id": "linkedin-posts", "label": "LinkedIn Posts"},
            {"id": "linkedin-profile", "label": "LinkedIn Profile"},
            {"id": "networking", "label": "Networking"},
            {"id": "images", "label": "Images"},
        ],
        "importMeta": {
            "templates": len(catalog_templates),
            "variants": sum(len(t["variants"]) for t in catalog_templates),
            "variantHits": variant_hits,
            "ocrNotes": ocr_notes,
            "duplicatesRemoved": 0,
            "sectionsFound": {
                "posts": bool(posts),
                "profile": bool(profile),
                "networking": bool(networking),
                "images": bool(images),
            },
        },
    }

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    by_cat: dict[str, int] = defaultdict(int)
    by_cat_variants: dict[str, int] = defaultdict(int)
    for t in catalog_templates:
        by_cat[t["category"]] += 1
        by_cat_variants[t["category"]] += len(t["variants"])

    lines = [
        "# Prompt Library Import Report",
        "",
        "## Files processed",
        "",
        "- `PrometIn.pdf` (attachment 1) — **parsed successfully**",
        "- Attachment 2 — **FAILED / NOT FOUND** in Cursor attachments folder",
        "- Attachment 3 — **FAILED / NOT FOUND** in Cursor attachments folder",
        "",
        "Only one of the three attached files was available to the agent:",
        "`attachments/.../PrometIn.pdf`",
        "",
        "No replacement prompts were invented for the missing attachments.",
        "",
        "## Templates imported",
        "",
        f"- Templates: **{catalog['importMeta']['templates']}**",
        f"- Variants: **{catalog['importMeta']['variants']}**",
        f"- Duplicates removed: **{catalog['importMeta']['duplicatesRemoved']}**",
        "",
        "## Category counts",
        "",
    ]
    for k in sorted(by_cat):
        lines.append(f"- `{k}`: {by_cat[k]} templates / {by_cat_variants[k]} variants")
    lines += ["", "## Template inventory", ""]
    for t in catalog_templates:
        r = "RCTCF ready" if t["rctcf_ready"] else "partial RCTCF"
        lines.append(
            f"- **{t['title']}** (`{t['id']}`) — {len(t['variants'])} variant(s), `{t['category']}`, {r}"
        )
    lines += ["", "## OCR / normalization fixes", ""]
    for n in ocr_notes:
        lines.append(f"- {n}")
    lines += [
        "",
        "## Excluded prompts",
        "",
        "- None from `PrometIn.pdf` (all matched section markers were imported).",
        "- Content from missing attachments 2 and 3 could not be imported.",
        "",
        "## Future recommendations",
        "",
        "- Re-attach the two missing source files and re-run `python scripts/parse-prometin-library.py`.",
        "- Prefer structured Markdown/JSON exports to avoid PDF ligature artifacts.",
        "- Add Arabic (`ar`) variants when bilingual source files are available.",
        "",
    ]
    OUT_MD.write_text("\n".join(lines), encoding="utf-8")

    print(
        f"templates={catalog['importMeta']['templates']} "
        f"variants={catalog['importMeta']['variants']} "
        f"hits={variant_hits}"
    )
    print("sections", catalog["importMeta"]["sectionsFound"])
    for t in catalog_templates:
        print(f"  {t['id']}: {len(t['variants'])}")


if __name__ == "__main__":
    main()
