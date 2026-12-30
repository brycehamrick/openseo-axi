import { describe, expect, it, vi } from 'vitest';
import { OpenSeoMcpClient } from '../src/api/mcp-client.js';

describe('OpenSeoMcpClient', () => {
  it('sends Bearer API key and optional CF Access headers and parses structuredContent', async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          result: {
            content: [{ type: 'text', text: 'Account: user@example.com' }],
            structuredContent: { userEmail: 'user@example.com', mode: 'hosted', creditsRemaining: 1000 },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const client = new OpenSeoMcpClient(
      {
        url: 'https://app.openseo.so/mcp',
        apiKey: 'oseo_test_key_12345',
        noAuth: false,
        cfAccessClientId: 'cf-client-id',
        cfAccessClientSecret: 'cf-client-secret',
      },
      { fetchImpl },
    );

    const res = await client.callTool('whoami', {});
    expect(res).toEqual({ userEmail: 'user@example.com', mode: 'hosted', creditsRemaining: 1000 });

    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer oseo_test_key_12345');
    expect(headers['CF-Access-Client-Id']).toBe('cf-client-id');
    expect(headers['CF-Access-Client-Secret']).toBe('cf-client-secret');
  });

  it('omits Authorization header in local_noauth mode', async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          result: { structuredContent: { projects: [] } },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const client = new OpenSeoMcpClient(
      { url: 'http://localhost:3001/mcp', noAuth: true },
      { fetchImpl },
    );
    await client.callTool('list_projects', {});

    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
  });

  it('parses text/event-stream (SSE) JSON-RPC responses', async () => {
    const sse = [
      'event: message',
      'data: {"jsonrpc":"2.0","id":1,"result":{"structuredContent":{"ok":true}}}',
      '',
    ].join('\n');

    const fetchImpl = vi.fn(async () =>
      new Response(sse, { status: 200, headers: { 'Content-Type': 'text/event-stream' } }),
    );

    const client = new OpenSeoMcpClient(
      { url: 'https://app.openseo.so/mcp', apiKey: 'oseo_test_key_12345', noAuth: false },
      { fetchImpl },
    );

    expect(await client.callTool('whoami', {})).toEqual({ ok: true });
  });

  it('redacts secrets from HTTP 401 error messages', async () => {
    const fetchImpl = vi.fn(async () =>
      new Response('Invalid key oseo_secret_token_999', { status: 401 }),
    );
    const client = new OpenSeoMcpClient(
      { url: 'https://app.openseo.so/mcp', apiKey: 'oseo_secret_token_999', noAuth: false },
      { fetchImpl },
    );

    await expect(client.callTool('whoami', {})).rejects.toThrow(/\[REDACTED\]/);
  });

  it('retries once on transient HTTP 503', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response('busy', { status: 503 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ jsonrpc: '2.0', id: 1, result: { structuredContent: { ok: true } } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    const client = new OpenSeoMcpClient(
      { url: 'https://app.openseo.so/mcp', apiKey: 'oseo_test_key_12345', noAuth: false },
      { fetchImpl },
    );

    expect(await client.callTool('whoami', {})).toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
});
