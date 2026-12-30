---
name: openseo-axi
description: "Use openseo-axi for OpenSEO tasks — keyword research, SERPs, domain/backlink analysis, site audits, rank tracking, AI visibility, Google Search Console, GA4 analytics, local SEO, and HTML reports — instead of calling the OpenSEO MCP server directly."
---

# openseo-axi

AXI-compliant CLI wrapper around the OpenSEO Streamable HTTP MCP server (`/mcp`).
Outputs compact TOON by default, with `--json` for raw MCP payloads and `--full` to disable truncation.

Assume `openseo-axi` is already installed locally on `PATH` (do **not** invoke it via `npx`).

## When to use

- Checking account status, credit balance, or listing projects
- Keyword research, keyword metrics, and saved keyword management
- Domain overview, ranked keywords, SERP competitors, and backlinks
- Live Google SERPs, location lookup, and local SEO / Google Maps grids
- Web search, scraping, mapping, crawling, brand/company/people research
- AI prompt research, AI visibility tracking, cost estimates, and exports
- Organic rank tracking creation, cost estimation, runs, schedules, and history
- Google Search Console sites, performance, URL inspection, and IndexNow
- Google Analytics / PostHog reports and search opportunities
- Technical site audits, issues, crawled pages, and Lighthouse results
- Saving, reading, sharing, and deleting HTML SEO reports and templates

## Auth

Configure via environment variables (no hardcoded credentials):

- `OPENSEO_URL` — MCP endpoint (default `https://app.openseo.so/mcp`; set to your self-hosted URL such as `http://localhost:3001/mcp` or `https://seo.example.com/mcp`)
- `OPENSEO_API_KEY` — Personal API key starting with `oseo_` (from **Settings -> API keys** on hosted `openseo.so` or self-hosted password mode)
- `OPENSEO_NO_AUTH=1` — Only for self-hosted Docker running `AUTH_MODE=local_noauth`
- `OPENSEO_PROJECT_ID` — Optional default project ID so `--project-id` can be omitted
- `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET` — Optional Cloudflare Access service token headers

## Invocation

Always run the local binary directly:

- `openseo-axi` — Live home view (account, mode, credits remaining, projects)
- `openseo-axi whoami` — Account, mode, scopes, and remaining credits (free)
- `openseo-axi projects list` — List projects; also `create`, `archive`, `research-website`, `save-website-setup`, `context-get`, `context-update`
- `openseo-axi keywords saved` — Saved keywords; also `save`, `remove`, `suggestions`, `research`, `metrics`
- `openseo-axi domain overview` — Domain footprint; also `keyword-suggestions`, `ranked-keywords`, `serp-competitors`
- `openseo-axi backlinks overview` — Backlink summary; also `profile`
- `openseo-axi serp results` — Live organic SERP; also `locations`, `jobs`
- `openseo-axi web search` — Live web search; also `scrape`, `map`, `crawl`, `research`, `news`, `brand`, `styleguide`, `companies`, `people`, `enrich-person`
- `openseo-axi ai-visibility tracker` — AI visibility config; also `explore-prompt`, `generate-prompts`, `research-prompts`, `complete-setup`, `update-keywords`, `save-tracker`, `estimate-cost`, `schedule`, `run`, `run-status`, `results`, `answer`, `sources`, `trend`, `export`
- `openseo-axi rank-tracking get` — Rank tracker status; also `create`, `history`, `add-keywords`, `remove-keywords`, `pin-keywords`, `estimate-cost`, `run`, `schedule`, `archive`
- `openseo-axi local-seo categories` — GBP categories; also `search`, `serp`, `questions`, `profile`, `reviews`, `updates`, `grid`, `tracker`
- `openseo-axi gsc sites` — Search Console sites; also `set-site`, `performance`, `inspect-urls`, `indexnow-submit`
- `openseo-axi analytics properties` — GA4 properties; also `set-property`, `overview`, `landing-pages`, `page-performance`, `conversions`, `opportunities`, `acquisition`, `measurement-health`, `ecommerce`, `site-search`, `audience`
- `openseo-axi audit list` — Site audits; also `run`, `delete`, `status`, `issues`, `pages`, `lighthouse`
- `openseo-axi reports list` — Saved reports; also `format`, `get`, `save`, `sharing`, `delete`, `templates`, `template-save`, `template-delete`
- `openseo-axi raw tools` — List all MCP tools exposed by the server; also `openseo-axi raw call <tool> --args '<json>' --confirm`

## Conventions

- Every command supports `--help`, `--json` (raw MCP response), `--full` (no truncation), and `--params '<json>'` (pass full/extra MCP tool arguments).
- **Credit-spending and destructive operations require `--confirm`.** Check free estimates first (e.g., `openseo-axi rank-tracking estimate-cost`, `openseo-axi ai-visibility estimate-cost`) before running paid checks.
- Flags are validated locally before credentials or network access; unknown flags exit with code `2`.
- Never echo or commit `OPENSEO_API_KEY` or Cloudflare Access secrets.
- Dedicated workflow skills (`ai-prompt-research`, `ai-visibility-audit`, `competitive-landscape`, `competitor-analysis`, `keyword-clustering`, `keyword-research`, `link-prospecting`, `local-seo`, `seo-audit`, `seo-coach`, `seo-project-setup`, `seo-report`) are also bundled under `skills/` for step-by-step SEO playbooks using `openseo-axi`.
