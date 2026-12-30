# AGENTS.md — openseo-axi

## Purpose

AXI-compliant Node.js (`>= 20`, ESM, TypeScript) CLI wrapper around the OpenSEO Streamable HTTP MCP server (`/mcp`). Covers all 101 primary tools across 13 command families plus `whoami` and a `raw` escape hatch, with TOON output compression via `axi-sdk-js`.

## Rules

- Single runtime dependency: `axi-sdk-js`.
- `src/api/mcp-client.ts` is the ONLY file that calls `fetch`.
- Validate all flags and `--confirm` locally BEFORE loading credentials or calling the network (`VALIDATION_ERROR` -> exit code 2).
- Require `--confirm` for all credit-spending operations, recurring schedules, public sharing changes, and destructive mutations.
- Never commit or echo `OPENSEO_API_KEY`, `CF_ACCESS_CLIENT_ID`, `CF_ACCESS_CLIENT_SECRET`, or proprietary project IDs/domains.
- `dist/` is built with `tsc` and committed.
- Never add a root `SKILL.md` (it shadows `skills/` discovery).
- All 13 skills under `skills/` (`openseo-axi` + 12 adapted workflow skills) must have quoted single-line YAML `description` values and assume `openseo-axi` is installed locally (never `npx openseo-axi`).
- Do NOT open a PR to `kunchenguid/axi` until explicitly requested; keep catalog metadata in `catalog-contribution/`.

## Verification

```bash
npm run typecheck
npm test
npm run skill:check
npx -y skills@latest add . --list
npm pack --dry-run
```
