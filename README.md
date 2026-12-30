# ApiShift — Remote MCP Server for AI & Cloud API Change Intelligence

<p align="left">
  <img src="./assets/logo.svg" alt="ApiShift Logo" width="76" height="76" />
</p>

<p align="left">
  <a href="https://modelcontextprotocol.io"><img src="https://img.shields.io/badge/MCP_Spec-2026--07--28-0ea5e9?style=flat-square" alt="MCP Spec 2026-07-28" /></a>
  <a href="https://apishift-api-mcp.soportegridtools.workers.dev/mcp"><img src="https://img.shields.io/badge/Transport-Streamable_HTTP-10b981?style=flat-square" alt="Streamable HTTP" /></a>
  <a href="https://apishift-api-mcp.soportegridtools.workers.dev/.well-known/oauth-protected-resource"><img src="https://img.shields.io/badge/Auth-OAuth_2.1_(RFC_9728)-6366f1?style=flat-square" alt="OAuth 2.1 RFC 9728" /></a>
  <a href="https://apishift-web.pages.dev"><img src="https://img.shields.io/badge/Coverage-107_Sources_%C2%B7_33_Vendors-f59e0b?style=flat-square" alt="107 Sources across 33 Vendors" /></a>
  <a href="https://apify.com/soportegridtools/apishift-api-changes"><img src="https://img.shields.io/badge/Apify_Store-apishift--api--changes-ff4f00?style=flat-square" alt="Apify Actor apishift-api-changes" /></a>
</p>

[![ApiShift MCP connector](https://glama.ai/mcp/connectors/io.github.chinoed10-oss/apishift/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.chinoed10-oss/apishift)

**Catch silent token price hikes, LLM retirement cutoffs, rate-limit drops, and SLA/ToS changes before they break production.**  
ApiShift continuously monitors **107 official documentation & pricing endpoints across 33 AI, Cloud, and DevTools vendors** with zero WAF false positives — exposed via **5 strictly read-only MCP tools** over stateless **Streamable HTTP**.

- **Website & Live Trackers:** [https://apishift-web.pages.dev](https://apishift-web.pages.dev) · [Pricing & Plans](https://apishift-web.pages.dev/pricing) · [2027 Deprecation Calendar](https://apishift-web.pages.dev/deprecations/2027)
- **Remote MCP Endpoint:** `https://apishift-api-mcp.soportegridtools.workers.dev/mcp`
- **RFC 9728 OAuth Metadata:** `https://apishift-api-mcp.soportegridtools.workers.dev/.well-known/oauth-protected-resource`
- **Apify Store Actor (CI/CD, n8n, Make, Python/TS):** [https://apify.com/soportegridtools/apishift-api-changes](https://apify.com/soportegridtools/apishift-api-changes)
- **LLM Context Index:** [`llms.txt`](https://apishift-web.pages.dev/llms.txt) · [`llms-full.txt`](https://apishift-web.pages.dev/llms-full.txt) · [`feed.xml`](https://apishift-web.pages.dev/feed.xml)

---

## Quick Setup (Copy & Paste)

No local Docker container or Node runtime required. Connect directly to the remote **Streamable HTTP** endpoint with OAuth 2.1 (`mcp:read`) or a `Bearer` API key from your [ApiShift Pro / Agency plan](https://apishift-web.pages.dev/pricing).

### 1. Claude Desktop (`claude_desktop_config.json`)

For remote MCP connectors (Claude Desktop Settings → Integrations / Connectors, or config file):

```json
{
  "mcpServers": {
    "apishift": {
      "url": "https://apishift-api-mcp.soportegridtools.workers.dev/mcp"
    }
  }
}
```

> **Stdio bridge fallback** (only if your local Claude Desktop build requires a stdio wrapper):
> ```json
> {
>   "mcpServers": {
>     "apishift": {
>       "command": "npx",
>       "args": ["-y", "mcp-remote", "https://apishift-api-mcp.soportegridtools.workers.dev/mcp"]
>     }
>   }
> }
> ```

### 2. Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "apishift": {
      "url": "https://apishift-api-mcp.soportegridtools.workers.dev/mcp",
      "transport": "streamable-http"
    }
  }
}
```

### 3. VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "apishift": {
      "type": "http",
      "url": "https://apishift-api-mcp.soportegridtools.workers.dev/mcp"
    }
  }
}
```

### 4. Windsurf (`~/.codeium/windsurf/mcp_config.json`)

*(On Windows: `%USERPROFILE%\.codeium\windsurf\mcp_config.json`)*

```json
{
  "mcpServers": {
    "apishift": {
      "serverUrl": "https://apishift-api-mcp.soportegridtools.workers.dev/mcp"
    }
  }
}
```

> **Optional Direct Bearer Header** (for headless CI agents or subscribers bypassing browser OAuth): add `"headers": { "Authorization": "Bearer ${env:APISHIFT_API_KEY}" }` to your server block.

---

## MCP Tools Reference (5 Read-Only Tools)

Every tool strictly declares `{ "readOnlyHint": true, "destructiveHint": false, "openWorldHint": false }` and validates inputs with Zod.

| Tool Name | Purpose | Key Input Arguments |
| --- | --- | --- |
| `list_monitored_providers` | List monitored vendors, categories, official URLs, and live `health_status` across all 107 sources. | `vendor?` (`string`), `category?` (`pricing` \| `deprecations` \| `rate_limits` \| `changelog` \| `tos_sla` \| `catalog_json`) |
| `get_recent_diffs` | Fetch verified semantic diffs with severity, breaking-change flag, 3-line summary, and field-level evidence quotes. | `vendor?`, `category?`, `severity?` (`critical` \| `commercial` \| `informational`), `since?` (ISO date), `limit?` (`1`–`20`, default `10`) |
| `get_upcoming_deprecations` | List scheduled model & API retirement cutoff dates within a lookahead window. | `days?` (`1`–`1095`, default `180`), `vendor?` (`string`) |
| `compare_route_cutoffs` | Compare retirement cutoff dates for a model across Direct API, Vertex AI, AWS Bedrock, Azure AI Foundry, and Cloudflare Workers AI. | `model` (**required**, e.g. `"claude-3-7-sonnet"`), `routes?` (`["direct", "vertex-ai", "bedrock", "azure-ai-foundry", "workers-ai"]`) |
| `check_stack_impact` | Filter active verified diffs against an array of `vendor:model` production dependencies. | `stack` (**required**, `1`–`50` items matching `vendor:model`), `since?` (ISO date) |

---

## Real JSON Tool Call & Response Examples

### Example 1 — `check_stack_impact` (Audit your production LLM & Cloud stack)

**Request:**
```json
{
  "name": "check_stack_impact",
  "arguments": {
    "stack": [
      "openai:gpt-4o",
      "anthropic:claude-sonnet-4",
      "google-gemini:gemini-2.5-pro"
    ],
    "since": "2026-12-01"
  }
}
```

**Response:**
```json
{
  "checked_dependencies": 3,
  "impact_count": 1,
  "impacts": [
    {
      "dependency": "anthropic:claude-sonnet-4",
      "diff_id": "dif_a1b2c3d4e5f60718",
      "vendor_slug": "anthropic",
      "category": "pricing",
      "severity": "commercial",
      "breaking_change": false,
      "effective_date": "2027-01-15",
      "summary_3lines": "Prompt caching rates updated on high-throughput tiers.\nNo API schema changes required.\nRefresh FinOps per-million token assumptions.",
      "official_url": "https://platform.claude.com/docs/en/about-claude/pricing"
    }
  ]
}
```

### Example 2 — `compare_route_cutoffs` (Compare Direct API vs. Hyperscalers)

**Request:**
```json
{
  "name": "compare_route_cutoffs",
  "arguments": {
    "model": "claude-3-7-sonnet",
    "routes": ["direct", "vertex-ai", "bedrock", "azure-ai-foundry", "workers-ai"]
  }
}
```

**Response:**
```json
{
  "model": "claude-3-7-sonnet",
  "routes": [
    {
      "route": "direct",
      "label": "Direct Vendor API",
      "earliest_cutoff_date": "2027-03-31",
      "matches": [
        {
          "vendor_slug": "anthropic",
          "effective_date": "2027-03-31",
          "severity": "critical",
          "summary_3lines": "Legacy model snapshot scheduled for retirement on direct API.",
          "official_url": "https://platform.claude.com/docs/en/about-claude/model-deprecations"
        }
      ]
    },
    {
      "route": "bedrock",
      "label": "AWS Bedrock",
      "earliest_cutoff_date": null,
      "matches": []
    }
  ]
}
```

### Example 3 — `get_recent_diffs` & `list_monitored_providers`

```json
{
  "name": "get_recent_diffs",
  "arguments": {
    "vendor": "openai",
    "severity": "critical",
    "limit": 5
  }
}
```

```json
{
  "name": "list_monitored_providers",
  "arguments": {
    "category": "pricing"
  }
}
```

---

## Why Engineering & FinOps Teams Use ApiShift

1. **107 Verified Official Endpoints (33 Vendors):** Tracks OpenAI, Anthropic, Google Gemini, Google Vertex AI, AWS Bedrock, Azure AI Foundry, Cloudflare, Stripe, GitHub, Vercel, Supabase, DeepSeek, Mistral, Cohere, Groq, Together AI, Fireworks AI, OpenRouter, LiteLLM, Perplexity, xAI, ElevenLabs, Twilio, Resend, Clerk, Pinecone, Neon, Upstash, Modal, Replicate, Baseten, Fal.ai, and LangSmith.
2. **Zero WAF False Positives (Last-Known-Good Invariant):** Upstream HTTP `403`, `429`, `5xx`, timeouts, and bot/CAPTCHA challenge pages never trigger diff alerts and never overwrite the last verified snapshot.
3. **Deterministic Layer 0 First:** `Accept: text/markdown`, `ETag`, `Last-Modified`, canonical noise stripping, and SHA-256 comparison execute before any semantic diff extraction.
4. **Multi-Channel Delivery:** Query interactively via **Remote MCP**, automate CI/CD & no-code pipelines via the **[Apify Store Actor (`apishift-api-changes`)](https://apify.com/soportegridtools/apishift-api-changes)**, or subscribe to **REST API v1 & Signed Webhooks** at [apishift-web.pages.dev/pricing](https://apishift-web.pages.dev/pricing).

---

<!-- APISHIFT_DIGEST_START -->
## Latest Verified API & Pricing Changes

> Automated weekly digest (last 7 days, severity `critical`/`high`) · Updated `2026-12-28` · [RSS 2.0 Feed](https://apishift-web.pages.dev/feed.xml)

| Date | Vendor | Category | Severity | Change Summary | Source |
| --- | --- | --- | --- | --- | --- |
| `2026-12-27` | GitHub | `changelog` | **CRITICAL** (breaking) | GitHub Copilot deprecated specific models across all experiences including Copilot Chat and completions on December 18, 2026. | [Official](https://blog.github.com/changelog/feed/) |
| `2026-12-25` | Perplexity API | `changelog` | **CRITICAL** (breaking) | DeepSeek V4.1 Flash 1017 is deprecated and will sunset on January 15, 2027. | [Official](https://docs.perplexity.ai/docs/resources/changelog) |
| `2026-12-25` | LiteLLM | `catalog_json` | **CRITICAL** (breaking) | Updated Anthropic model configuration parameters and thinking token switches in LiteLLM catalog. | [Official](https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json) |

Get full before/after diffs, signed webhooks, Slack/Discord alerts, and Remote MCP access at **[ApiShift Pricing](https://apishift-web.pages.dev/pricing)**, or query on demand via the **[ApiShift Apify Actor (Pay-Per-Event)](https://apify.com/soportegridtools/apishift-api-changes)**.
<!-- APISHIFT_DIGEST_END -->

---

## Plans & Legal Policies

- **Live Web Trackers & Plans:** [https://apishift-web.pages.dev](https://apishift-web.pages.dev) *(Free $0/mo · Starter $49/mo · Pro $99/mo with Remote MCP & Signed Webhooks · Agency $199/mo)*
- **Apify Store Actor (Pay-Per-Event):** [https://apify.com/soportegridtools/apishift-api-changes](https://apify.com/soportegridtools/apishift-api-changes)
- **Terms of Service:** [https://apishift-web.pages.dev/terms](https://apishift-web.pages.dev/terms)
- **Privacy Policy:** [https://apishift-web.pages.dev/privacy](https://apishift-web.pages.dev/privacy)
- **Refund Policy (14-day):** [https://apishift-web.pages.dev/refund-policy](https://apishift-web.pages.dev/refund-policy)
- **Support:** [support@apishift.dev](mailto:support@apishift.dev)
