import { describe, expect, it } from 'vitest';
import { loadConfig, redact, validateEndpointUrl } from '../src/lib/env.js';

describe('env & config', () => {
  it('accepts hosted https URL and localhost/private http URLs', () => {
    expect(validateEndpointUrl('https://app.openseo.so/mcp/')).toBe('https://app.openseo.so/mcp');
    expect(validateEndpointUrl('http://localhost:3001/mcp')).toBe('http://localhost:3001/mcp');
    expect(validateEndpointUrl('http://127.0.0.1:3001/mcp')).toBe('http://127.0.0.1:3001/mcp');
    expect(validateEndpointUrl('http://100.80.10.5:3001/mcp')).toBe('http://100.80.10.5:3001/mcp');
  });

  it('rejects insecure public http, embedded credentials, query, and fragments', () => {
    expect(() => validateEndpointUrl('http://seo.example.com/mcp')).toThrow();
    expect(() => validateEndpointUrl('https://user:pass@app.openseo.so/mcp')).toThrow();
    expect(() => validateEndpointUrl('https://app.openseo.so/mcp?key=1')).toThrow();
    expect(() => validateEndpointUrl('https://app.openseo.so/mcp#frag')).toThrow();
  });

  it('enforces oseo_ prefix when OPENSEO_API_KEY is supplied', () => {
    expect(() =>
      loadConfig({ env: { OPENSEO_API_KEY: 'sk-invalid-12345' } }),
    ).toThrow(/oseo_/);
  });

  it('requires both CF Access headers together', () => {
    expect(() =>
      loadConfig({ env: { CF_ACCESS_CLIENT_ID: 'cf-id-only' } }),
    ).toThrow(/CF_ACCESS_CLIENT_SECRET/);
  });

  it('allows OPENSEO_NO_AUTH=1 without API key', () => {
    const cfg = loadConfig({
      env: { OPENSEO_URL: 'http://localhost:3001/mcp', OPENSEO_NO_AUTH: '1' },
    });
    expect(cfg.noAuth).toBe(true);
    expect(cfg.apiKey).toBeUndefined();
  });

  it('requires auth when neither API key, noAuth, nor CF Access is set', () => {
    expect(() => loadConfig({ env: {} })).toThrow(/Missing OpenSEO credentials/);
  });

  it('redacts API keys and CF Access secrets', () => {
    const raw = 'err oseo_abcdef123456 and secret my-cf-secret-xyz and id my-cf-id-123';
    const safe = redact(raw, {
      apiKey: 'oseo_abcdef123456',
      cfAccessClientSecret: 'my-cf-secret-xyz',
      cfAccessClientId: 'my-cf-id-123',
    });
    expect(safe).not.toContain('abcdef123456');
    expect(safe).not.toContain('my-cf-secret-xyz');
    expect(safe).not.toContain('my-cf-id-123');
    expect(safe).toContain('[REDACTED]');
  });
});
