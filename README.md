# ApiShift Remote MCP Server

<p align="left">
  <img src="./assets/logo.svg" alt="ApiShift Logo" width="80" height="80" />
</p>

**Semantic API change intelligence for AI, Cloud, and DevTools teams** — delivered over stateless **Streamable HTTP** (`Spec MCP 2026-07-28`) with OAuth 2.1 (RFC 9728) authentication.

Stop discovering silent token price hikes, model deprecation cutoffs, rate-limit reductions, or SLA/ToS changes after production breaks. ApiShift continuously monitors **60 official vendor documentation sources** across OpenAI, Anthropic, Google Gemini, AWS Bedrock, Azure AI Foundry, Google Vertex AI, Cloudflare, Stripe, GitHub, Vercel, Supabase, DeepSeek, Mistral, Cohere, Groq, Together AI, Fireworks AI, OpenRouter, LiteLLM, and more.

- **Remote MCP Endpoint:** `https://apishift-api-mcp.soportegridtools.workers.dev/mcp`
- **RFC 9728 Protected Resource Metadata:** `https://apishift-api-mcp.soportegridtools.workers.dev/.well-known/oauth-protected-resource`
- **Website & Live Trackers:** https://apishift-web.pages.dev
- **Pricing & Plans:** https://apishift-web.pages.dev/pricing
- **LLM Index:** https://apishift-web.pages.dev/llms.txt

---

## Why ApiShift?

- **Zero WAF False Positives (Last-Known-Good Rule):** HTTP `403`, `429`, `5xx`, timeouts, and bot/CAPTCHA challenges never emit diff alerts and never overwrite the last verified snapshot.
- **Deterministic Layer 0 First:** `Accept: text/markdown`, `ETag`, `Last-Modified`, canonical noise stripping, and SHA-256 comparison execute before any semantic diff analysis.
- **Five Read-Only Tools:** Every tool declares `readOnlyHint: true`, `destructiveHint: false`, and `openWorldHint: false`.

---

## Available MCP Tools (Read-Only)

### 1. `list_monitored_providers`
Returns the catalog of AI, Cloud, and DevTools vendors monitored by ApiShift along with source categories and health status.

```json
{
  "name": "list_monitored_providers",
  "arguments": {
    "category": "pricing",
    "vendor": "openai"
  }
}
```

### 2. `get_recent_diffs`
Fetches verified semantic changes detected across pricing, deprecations, rate limits, changelogs, and ToS/SLA pages (max `20` results).

```json
{
  "name": "get_recent_diffs",
  "arguments": {
    "vendor": "anthropic",
    "severity": "commercial",
    "since": "2026-12-01",
    "limit": 10
  }
}
```

### 3. `get_upcoming_deprecations`
Lists upcoming model and API deprecations with effective cutoff dates inside the requested lookahead window (`days`, default `180`, max `1095`).

```json
{
  "name": "get_upcoming_deprecations",
  "arguments": {
    "days": 180,
    "vendor": "openai"
  }
}
```

### 4. `compare_route_cutoffs`
Compares deprecation and retirement cutoff dates for a given model across direct vendor APIs, Google Vertex AI, AWS Bedrock, Azure AI Foundry, and Cloudflare Workers AI.

```json
{
  "name": "compare_route_cutoffs",
  "arguments": {
    "model": "claude-3-7-sonnet",
    "routes": ["direct", "vertex-ai", "bedrock", "azure-ai-foundry", "workers-ai"]
  }
}
```

### 5. `check_stack_impact`
Accepts an array of active dependencies in `vendor:model` format and returns only active verified diffs impacting those specific dependencies.

```json
{
  "name": "check_stack_impact",
  "arguments": {
    "stack": ["openai:gpt-4o", "anthropic:claude-sonnet-4", "google-gemini:gemini-2.5-pro"],
    "since": "2026-12-01"
  }
}
```

---

## Authentication

ApiShift uses **OAuth 2.1 with PKCE** (CIMD & Dynamic Client Registration supported) protected via RFC 9728 metadata:

- Protected Resource Metadata: `https://apishift-api-mcp.soportegridtools.workers.dev/.well-known/oauth-protected-resource`
- Scope: `mcp:read`
- Direct Bearer API key access is also supported for active **Pro** and **Agency** subscribers.

---

## Quick Setup (Copy & Paste)

### Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "apishift": {
      "url": "https://apishift-api-mcp.soportegridtools.workers.dev/mcp"
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)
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

### VS Code (`.vscode/mcp.json`)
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

### Cline (`cline_mcp_settings.json`)
```json
{
  "mcpServers": {
    "apishift": {
      "url": "https://apishift-api-mcp.soportegridtools.workers.dev/mcp",
      "transportType": "streamableHttp",
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

---

---

<!-- APISHIFT_DIGEST_START -->
## Latest Verified API & Pricing Changes

> Automated weekly digest (last 7 days, severity `critical`/`high`) · Updated `2026-12-28` · [RSS 2.0 Feed](https://apishift-web.pages.dev/feed.xml)

| Date | Vendor | Category | Severity | Change Summary | Source |
| --- | --- | --- | --- | --- | --- |
| `2026-12-27` | GitHub | `changelog` | **CRITICAL** (breaking) | GitHub Copilot deprecated specific models across all experiences including Copilot Chat and completions on December 18, 2026. | [Official](https://blog.github.com/changelog/feed/) |
| `2026-12-25` | Perplexity API | `changelog` | **CRITICAL** (breaking) | DeepSeek V4.1 Flash 1017 is deprecated and will sunset on January 15, 2027. | [Official](https://docs.perplexity.ai/docs/resources/changelog) |
| `2026-12-25` | LiteLLM | `catalog_json` | **CRITICAL** (breaking) | Updated Anthropic model configuration parameters and thinking token switches in LiteLLM catalog. | [Official](https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json) |

Get full before/after diffs, signed webhooks, Slack/Discord alerts, and Remote MCP access at **[ApiShift Pricing](https://apishift-web.pages.dev/pricing)**, or query on demand via the **[ApiShift Apify Actor (Pay-Per-Event)](https://console.apify.com/actors/PibCh04Y6An7v67mZ)**.
<!-- APISHIFT_DIGEST_END -->

---

## Plans & Legal Policies

- **Plans & Checkout:** https://apishift-web.pages.dev/pricing *(Free, Starter $49/mo, Pro $99/mo with MCP & Webhooks, Agency $199/mo)*
- **Terms of Service:** https://apishift-web.pages.dev/terms
- **Privacy Policy:** https://apishift-web.pages.dev/privacy
- **Refund Policy (14-day):** https://apishift-web.pages.dev/refund-policy
- **Support:** support@apishift.dev
