# ApiShift Remote MCP Server

Real-time change intelligence across **107 official AI, Cloud, and DevTools API sources (33 vendors)** — tracking pricing changes, model deprecations, rate limits, changelogs, and ToS/SLA updates.

- **Live Diff Explorer (Free):** https://apishift-web.pages.dev
- **Plans & Pricing:** https://apishift-web.pages.dev/pricing
- **Remote MCP Endpoint (Streamable HTTP):** `https://apishift-api-mcp.soportegridtools.workers.dev/mcp`
- **OAuth 2.1 Metadata (RFC 9728):** `https://apishift-api-mcp.soportegridtools.workers.dev/.well-known/oauth-protected-resource`
- **Public REST API v1:** `https://apishift-api-mcp.soportegridtools.workers.dev/v1/diffs`
- **RSS 2.0 Feed:** https://apishift-web.pages.dev/feed.xml

## Quick Setup (Claude Desktop, Cursor, VS Code, Windsurf)

Add the stateless Streamable HTTP endpoint to your MCP client configuration:

```json
{
  "mcpServers": {
    "apishift": {
      "url": "[https://apishift-api-mcp.soportegridtools.workers.dev/mcp](https://apishift-api-mcp.soportegridtools.workers.dev/mcp)",
      "transport": "streamable-http"
    }
  }
}
