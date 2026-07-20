# AI providers (Gemini + Groq)

PromptIn’s live analysis path uses **Google Gemini** and **Groq** only. Keys stay server-side (`GROQ_API_KEY`, `GOOGLE_GEMINI_API_KEY`) and must never use a `NEXT_PUBLIC_` prefix.

## Models

| Variable              | Default                 | Notes                      |
| --------------------- | ----------------------- | -------------------------- |
| `GROQ_MODEL`          | `llama-3.1-8b-instant`  | Low-cost Groq chat model   |
| `GOOGLE_GEMINI_MODEL` | `gemini-3.1-flash-lite` | Low-cost Gemini Flash-Lite |

### Model change (2026-07)

`gemini-2.5-flash` returns **404 for many new API keys** (“no longer available to new users”). The default was switched to **`gemini-3.1-flash-lite`** (supported low-cost replacement). Override anytime with `GOOGLE_GEMINI_MODEL` in `.env.local`.

If health reports Gemini unavailable with a model/404 message, set `GOOGLE_GEMINI_MODEL` to another currently listed model (for example `gemini-3.5-flash`) and restart the dev server.

## Consensus

When both providers succeed:

```
consensus_score = round((gemini_score + groq_score) / 2)
```

Equal weight. No third model. Consensus is omitted until both succeed.

## Prompt optimization roles

`POST /api/ai/improve` uses dual-provider optimization:

1. **Generator** creates the improved prompt (default Gemini)
2. **Reviewer** checks RCTCF improvements were applied (default Groq)

| Variable               | Default  | Notes                            |
| ---------------------- | -------- | -------------------------------- |
| `AI_IMPROVE_GENERATOR` | `gemini` | Set to `groq` to swap generator  |
| `AI_IMPROVE_REVIEWER`  | `groq`   | Set to `gemini` to swap reviewer |

If the generator fails, the other live provider is tried. If review fails, the improved prompt is still returned with `reviewUnavailable: true`.

Optimization never invents personal facts; missing details become placeholders such as `[University Name]` or `[Target Job Title]`.

## Mock mode

Set `AI_MOCK=true` only for deterministic offline scores. Missing keys do **not** silently fake results.
