import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { AxiError } from 'axi-sdk-js';

export const DEFAULT_OPENSEO_URL = 'https://app.openseo.so/mcp';
export const API_KEY_PREFIX = 'oseo_';

/**
 * Loads a simple KEY=VALUE .env file from cwd if present without overwriting
 * variables already set in process.env.
 */
export function loadDotEnv(cwd: string = process.cwd()): void {
  const envPath = path.join(cwd, '.env');
  if (!existsSync(envPath)) return;
  let content: string;
  try {
    content = readFileSync(envPath, 'utf8');
  } catch {
    return;
  }
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    if (!key || process.env[key] !== undefined) continue;
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('\x22') && val.endsWith('\x22')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

export interface OpenSeoConfig {
  url: string;
  apiKey?: string;
  noAuth: boolean;
  defaultProjectId?: string;
  cfAccessClientId?: string;
  cfAccessClientSecret?: string;
}

export interface LoadConfigOptions {
  requireAuth?: boolean;
  env?: NodeJS.ProcessEnv;
}

export const SETUP_HINT =
  'Set OPENSEO_API_KEY (from OpenSEO Settings -> API keys), or set OPENSEO_NO_AUTH=1 for self-hosted local_noauth deployments. See README.md for setup.';

function isTruthy(val: string | undefined): boolean {
  if (!val) return false;
  const v = val.trim().toLowerCase();
  return v === '1' || v === 'true' || v === 'yes';
}

function isLocalOrPrivateHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '[::1]') return true;
  if (h.endsWith('.local') || h.endsWith('.ts.net') || h.endsWith('.internal')) return true;
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}$/.test(h)) return true; // Tailscale CGNAT
  return false;
}

export function validateEndpointUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AxiError(
      `Invalid OPENSEO_URL "${trimmed}". Expected a full URL such as ${DEFAULT_OPENSEO_URL}.`,
      'VALIDATION_ERROR',
    );
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new AxiError(
      `Invalid OPENSEO_URL protocol "${parsed.protocol}". Use https:// (or http:// for local/private self-hosted hosts).`,
      'VALIDATION_ERROR',
    );
  }
  if (parsed.protocol === 'http:' && !isLocalOrPrivateHost(parsed.hostname)) {
    throw new AxiError(
      `Insecure http:// OPENSEO_URL is only allowed for localhost or private network hosts (got "${parsed.hostname}"). Use https://.`,
      'VALIDATION_ERROR',
    );
  }
  if (parsed.username || parsed.password) {
    throw new AxiError(
      'OPENSEO_URL must not contain embedded credentials.',
      'VALIDATION_ERROR',
    );
  }
  if (parsed.search || parsed.hash) {
    throw new AxiError(
      'OPENSEO_URL must not contain query parameters or fragments.',
      'VALIDATION_ERROR',
    );
  }

  // Strip trailing slash for consistency, keep path (e.g. /mcp)
  return parsed.toString().replace(/\/+$/, '');
}

export function redact(text: string, config?: Partial<OpenSeoConfig>): string {
  let out = text;
  const secrets = [
    config?.apiKey,
    config?.cfAccessClientSecret,
    config?.cfAccessClientId,
  ];
  for (const secret of secrets) {
    if (secret && secret.length >= 4) {
      out = out.split(secret).join('[REDACTED]');
    }
  }
  // Always scrub anything that looks like an OpenSEO API key
  out = out.replace(/oseo_[A-Za-z0-9_-]{4,}/g, 'oseo_[REDACTED]');
  return out;
}

export function loadConfig(options: LoadConfigOptions = {}): OpenSeoConfig {
  const env = options.env ?? process.env;
  const requireAuth = options.requireAuth ?? true;

  const rawUrl = env.OPENSEO_URL?.trim() || DEFAULT_OPENSEO_URL;
  const url = validateEndpointUrl(rawUrl);

  const apiKey = env.OPENSEO_API_KEY?.trim() || undefined;
  const noAuth = isTruthy(env.OPENSEO_NO_AUTH);
  const defaultProjectId = env.OPENSEO_PROJECT_ID?.trim() || undefined;
  const cfAccessClientId = env.CF_ACCESS_CLIENT_ID?.trim() || undefined;
  const cfAccessClientSecret = env.CF_ACCESS_CLIENT_SECRET?.trim() || undefined;

  if (apiKey && !apiKey.startsWith(API_KEY_PREFIX)) {
    throw new AxiError(
      `OPENSEO_API_KEY must start with "${API_KEY_PREFIX}". Copy a valid key from OpenSEO Settings -> API keys.`,
      'VALIDATION_ERROR',
      [SETUP_HINT],
    );
  }

  if ((cfAccessClientId && !cfAccessClientSecret) || (!cfAccessClientId && cfAccessClientSecret)) {
    throw new AxiError(
      'Both CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET must be set together for Cloudflare Access.',
      'VALIDATION_ERROR',
    );
  }

  if (requireAuth && !apiKey && !noAuth && !cfAccessClientId) {
    throw new AxiError(
      'Missing OpenSEO credentials. Set OPENSEO_API_KEY (or OPENSEO_NO_AUTH=1 for self-hosted local_noauth, or Cloudflare Access service tokens).',
      'AUTH_ERROR',
      [SETUP_HINT],
    );
  }

  return {
    url,
    apiKey,
    noAuth,
    defaultProjectId,
    cfAccessClientId,
    cfAccessClientSecret,
  };
}
