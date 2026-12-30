# openseo-axi

AXI-compliant Node.js CLI wrapper for the [OpenSEO](https://openseo.so) Streamable HTTP MCP server (`/mcp`).

Works with **hosted `openseo.so`** and **all self-hosted deployments** (Docker password mode, Docker `local_noauth`, and Cloudflare Access). Outputs compact [TOON](https://axi.md/) by default, with `--json` for raw MCP responses and `--full` to disable truncation.

---

## Install

Requires **Node.js >= 20**.

```bash
npm install -g openseo-axi
```

Verify the installed binary:

```bash
openseo-axi --version
openseo-axi --help
```

### Install Agent Skills

Install the main `openseo-axi` skill globally (assumes `openseo-axi` is already installed locally on `PATH`):

```bash
npx -y skills@latest add brycehamrick/openseo-axi --skill openseo-axi -g
```

This repository also bundles **12 adapted OpenSEO workflow skills** as separate installable skills (`ai-prompt-research`, `ai-visibility-audit`, `competitive-landscape`, `competitor-analysis`, `keyword-clustering`, `keyword-research`, `link-prospecting`, `local-seo`, `seo-audit`, `seo-coach`, `seo-project-setup`, `seo-report`):

```bash
# List all available skills
npx -y skills@latest add brycehamrick/openseo-axi --list

# Install an individual workflow skill
npx -y skills@latest add brycehamrick/openseo-axi --skill keyword-research -g
```

---

## Authentication & Configuration

`openseo-axi` connects to OpenSEO's `/mcp` endpoint using environment variables. See [`.env.example`](./.env.example).

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `OPENSEO_URL` | No | `https://app.openseo.so/mcp` | Full URL to the OpenSEO `/mcp` endpoint |
| `OPENSEO_API_KEY` | Unless `local_noauth` or CF Access | — | Personal API key starting with `oseo_` |
| `OPENSEO_NO_AUTH` | Only for `local_noauth` | — | Set to `1` for self-hosted Docker without sign-in |
| `OPENSEO_PROJECT_ID` | No | — | Default project ID when `--project-id` is omitted |
| `CF_ACCESS_CLIENT_ID` | Only for CF Access | — | Cloudflare Access service token client ID |
| `CF_ACCESS_CLIENT_SECRET` | Only for CF Access | — | Cloudflare Access service token client secret |

### 1. Hosted OpenSEO (`openseo.so`)

1. Sign in at [app.openseo.so](https://app.openseo.so).
2. Open **Settings → API keys** and create a new key (copy it immediately; it starts with `oseo_`).
   API keys are scoped to the workspace that was active when created.
3. Export the key:

```bash
export OPENSEO_API_KEY="oseo_YOUR_KEY"
openseo-axi
```

### 2. Self-Hosted OpenSEO (Password Accounts — Docker or Cloudflare)

1. Open your self-hosted OpenSEO instance, go to **Settings → API keys**, and create a key (`oseo_...`).
2. Point `OPENSEO_URL` to your instance's `/mcp` endpoint:

```bash
export OPENSEO_URL="https://seo.example.com/mcp"
export OPENSEO_API_KEY="oseo_YOUR_KEY"
openseo-axi
```

### 3. Self-Hosted Docker Without Sign-In (`AUTH_MODE=local_noauth`)

For private/Tailscale/loopback Docker deployments running `AUTH_MODE=local_noauth`, no API key is needed:

```bash
export OPENSEO_URL="http://localhost:3001/mcp"
export OPENSEO_NO_AUTH=1
openseo-axi
```

`http://` is permitted only for `localhost`, `127.0.0.1`, `[::1]`, `.local`, `.ts.net`, `.internal`, and private RFC1918 / Tailscale IP ranges. Public hosts require `https://`.

### 4. Self-Hosted Behind Cloudflare Access

If your self-hosted instance sits behind Cloudflare Zero Trust Access, provide a service token (optionally alongside `OPENSEO_API_KEY`):

```bash
export OPENSEO_URL="https://seo.example.com/mcp"
export CF_ACCESS_CLIENT_ID="your-client-id"
export CF_ACCESS_CLIENT_SECRET="your-client-secret"
# Optional if OpenSEO also expects an API key:
export OPENSEO_API_KEY="oseo_YOUR_KEY"
openseo-axi
```

---

## Safety: `--confirm` for Credits & Destructive Actions

`openseo-axi` enforces `--confirm` **locally before any network request** for:

- Every credit-spending operation (`keywords research`, `keywords metrics`, `domain overview`, `serp results`, `backlinks *`, `web *`, `ai-visibility run/explore-prompt/schedule`, `rank-tracking run/schedule`, `local-seo` paid calls, `audit run`, etc.)
- Every destructive operation (`archive`, `delete`, `remove`, `context-update`, `reports sharing`, `gsc indexnow-submit`)
- `raw call <tool>`

For rank tracking and AI visibility, run the free cost estimate first:

```bash
openseo-axi rank-tracking estimate-cost --project-id <id> --tracker-id <tracker-id>
openseo-axi rank-tracking run --project-id <id> --tracker-id <tracker-id> --max-cost-credits 500 --confirm
```

---

## Command Families

Run `openseo-axi <family> --help` or `openseo-axi <family> <subcommand> --help` for exact flags.

| Command | Description |
| --- | --- |
| `openseo-axi` / `whoami` | Live home view: account, server mode, remaining credits, projects |
| `projects` | List, create, archive, research website, read/update shared project context |
| `keywords` | Saved keywords, save/remove, suggestions, bulk research, metrics |
| `domain` | Domain overview, keyword suggestions, ranked keywords, SERP competitors |
| `backlinks` | Backlink overview and detailed profile |
| `serp` | Live Google SERPs, location search, Google Jobs |
| `web` | Search, scrape, map, crawl, research, news, brand, styleguide, companies, people |
| `ai-visibility` | AI prompt research, tracker config, cost estimates, schedules, runs, trends, exports |
| `rank-tracking` | Trackers, history, keyword lists, cost estimates, runs, schedules, archive |
| `local-seo` | Local business search, Maps SERP, GBP profile/reviews/updates/Q&A, categories, grid |
| `gsc` | Search Console sites, performance, URL inspection, IndexNow submit |
| `analytics` | GA4 / PostHog properties, organic traffic, landing pages, conversions, opportunities |
| `audit` | Site audits: run, list, delete, status, issues, crawled pages, Lighthouse |
| `reports` | Format guide, list, get, save, public sharing toggle, delete, report templates |
| `raw` | Escape hatch: `raw tools` and `raw call <tool> --args '<json>' --confirm` |

### Global Flags

- `--json` — Raw MCP response as JSON
- `--full` — Disable row and string truncation
- `--confirm` — Confirm credit-spending or destructive actions
- `--params '<json>'` — Pass extra or full MCP tool arguments as JSON
- `--help` / `-h` — Concise command help

---

## Development

```bash
npm install
npm run typecheck
npm test
npm run skill:check
npx -y skills@latest add . --list
```

`dist/` is compiled with `tsc` and committed alongside source changes. Never commit real API keys, tokens, project IDs, or proprietary domains.

## License

MIT — Bryce Hamrick
