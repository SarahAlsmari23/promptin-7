import type { AnalyticsDashboardData } from "@/features/analytics/types";
import {
  formatMs,
  formatPct,
  formatScore,
} from "@/features/analytics/utils/stats";

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function exportAnalyticsCsv(data: AnalyticsDashboardData) {
  const rows = [
    ["metric", "value"],
    ["overall_prompt_score", formatScore(data.overview.overallPromptScore, "")],
    [
      "average_recruiter_score",
      formatScore(data.overview.averageRecruiterScore, ""),
    ],
    ["average_consensus", formatScore(data.overview.averageConsensus, "")],
    ["total_prompts", String(data.overview.totalPrompts)],
    ["total_optimizations", String(data.overview.totalOptimizations)],
    ["total_versions", String(data.overview.totalVersions)],
    [
      "average_improvement_pct",
      formatPct(data.overview.averageImprovementPct, ""),
    ],
    ["success_rate", formatScore(data.overview.successRate, "")],
    ...data.scoreHistory.map((point) => [
      `score_${point.date}`,
      formatScore(point.promptScore, ""),
    ]),
  ];
  const csv = rows
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");
  downloadBlob(
    `promptin-analytics-${data.range}.csv`,
    csv,
    "text/csv;charset=utf-8",
  );
}

export function exportAnalyticsMarkdown(data: AnalyticsDashboardData) {
  const lines = [
    `# PromptIn Analytics Report`,
    ``,
    `Range: **${data.range}**`,
    `Generated: ${new Date(data.generatedAt).toLocaleString()}`,
    ``,
    `## Overview`,
    ``,
    `- Overall Prompt Score: ${formatScore(data.overview.overallPromptScore)}`,
    `- Average Recruiter Score: ${formatScore(data.overview.averageRecruiterScore)}`,
    `- Average Consensus: ${formatScore(data.overview.averageConsensus)}`,
    `- Total Prompts: ${data.overview.totalPrompts}`,
    `- Total Optimizations: ${data.overview.totalOptimizations}`,
    `- Total Versions: ${data.overview.totalVersions}`,
    `- Average Improvement: ${formatPct(data.overview.averageImprovementPct)}`,
    `- Avg Generation Time: ${formatMs(data.overview.averageGenerationTimeMs)}`,
    `- Success Rate: ${formatScore(data.overview.successRate)}%`,
    ``,
    `## Insights`,
    ``,
    ...data.insights.map(
      (insight) => `- **${insight.title}** — ${insight.body}`,
    ),
    ``,
    `## Achievements`,
    ``,
    ...data.achievements.map(
      (item) =>
        `- ${item.unlocked ? "✓" : "○"} ${item.title} (${item.progress}/${item.target})`,
    ),
  ];
  downloadBlob(
    `promptin-analytics-${data.range}.md`,
    lines.join("\n"),
    "text/markdown;charset=utf-8",
  );
}

export function exportAnalyticsTxt(data: AnalyticsDashboardData) {
  const text = [
    "PromptIn Analytics Summary",
    `Range: ${data.range}`,
    `Generated: ${new Date(data.generatedAt).toLocaleString()}`,
    "",
    `Prompt Score: ${formatScore(data.overview.overallPromptScore)}`,
    `Recruiter Score: ${formatScore(data.overview.averageRecruiterScore)}`,
    `Consensus: ${formatScore(data.overview.averageConsensus)}`,
    `Prompts: ${data.overview.totalPrompts}`,
    `Optimizations: ${data.overview.totalOptimizations}`,
    `Versions: ${data.overview.totalVersions}`,
    "",
    "Latest insights:",
    ...data.insights.map((insight) => `- ${insight.title}: ${insight.body}`),
  ].join("\n");
  downloadBlob(
    `promptin-analytics-${data.range}.txt`,
    text,
    "text/plain;charset=utf-8",
  );
}

/** Lightweight print-friendly HTML the browser can save as PDF. */
export function exportAnalyticsPdf(data: AnalyticsDashboardData) {
  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>PromptIn Analytics</title>
  <style>
    body { font-family: Georgia, serif; color: #0a1a2f; padding: 32px; }
    h1 { color: #0A66C2; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .card { border: 1px solid #d7dee8; border-radius: 12px; padding: 12px; }
    li { margin-bottom: 8px; }
  </style>
</head>
<body>
  <h1>PromptIn Analytics</h1>
  <p>Range: ${data.range} · ${new Date(data.generatedAt).toLocaleString()}</p>
  <div class="grid">
    <div class="card"><strong>Prompt Score</strong><div>${formatScore(data.overview.overallPromptScore)}</div></div>
    <div class="card"><strong>Recruiter</strong><div>${formatScore(data.overview.averageRecruiterScore)}</div></div>
    <div class="card"><strong>Consensus</strong><div>${formatScore(data.overview.averageConsensus)}</div></div>
  </div>
  <h2>Insights</h2>
  <ul>${data.insights.map((i) => `<li><strong>${i.title}</strong> — ${i.body}</li>`).join("")}</ul>
  <h2>Achievements</h2>
  <ul>${data.achievements.map((a) => `<li>${a.unlocked ? "Unlocked" : "In progress"}: ${a.title} (${a.progress}/${a.target})</li>`).join("")}</ul>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;
  const win = window.open(
    "",
    "_blank",
    "noopener,noreferrer,width=900,height=700",
  );
  if (!win) return;
  win.document.write(html);
  win.document.close();
}
