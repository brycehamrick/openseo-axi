import { AxiError } from 'axi-sdk-js';
import { type OpenSeoConfig, redact, SETUP_HINT } from '../lib/env.js';

export interface McpContentBlock {
  type: string;
  text?: string;
  data?: string;
  mimeType?: string;
  uri?: string;
}

export interface McpToolCallResult {
  content?: McpContentBlock[];
  isError?: boolean;
  structuredContent?: unknown;
}

export interface McpToolInfo {
  name: string;
  title?: string;
  description?: string;
  inputSchema?: Record<string, unknown>;
  annotations?: Record<string, unknown>;
}

export interface McpClientOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  version?: string;
}

interface JsonRpcResponse<T> {
  jsonrpc: string;
  id?: number | string | null;
  result?: T;
  error?: { code: number; message: string; data?: unknown };
}

function parseMaybeJson(text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return text;
    }
  }
  return text;
}

function parseSseJson<T>(body: string, expectedId: number): JsonRpcResponse<T> | null {
  const lines = body.split(/\r?\n/);
  let lastParsed: JsonRpcResponse<T> | null = null;
  let dataBuffer: string[] = [];

  const flush = () => {
    if (dataBuffer.length === 0) return;
    const raw = dataBuffer.join('\n').trim();
    dataBuffer = [];
    if (!raw || raw === '[DONE]') return;
    try {
      const parsed = JSON.parse(raw) as JsonRpcResponse<T>;
      if (parsed && typeof parsed === 'object') {
        lastParsed = parsed;
        if (parsed.id === expectedId) return parsed;
      }
    } catch {
      // ignore non-JSON SSE comments / keepalives
    }
    return undefined;
  };

  for (const line of lines) {
    if (line.startsWith('data:')) {
      dataBuffer.push(line.slice(5).trimStart());
    } else if (line.trim() === '') {
      const match = flush();
      if (match) return match;
    }
  }
  const match = flush();
  if (match) return match;
  return lastParsed;
}

function extractToolError(result: McpToolCallResult, config: OpenSeoConfig): string {
  const parts: string[] = [];
  for (const block of result.content ?? []) {
    if (block.type === 'text' && block.text) {
      const parsed = parseMaybeJson(block.text);
      if (parsed && typeof parsed === 'object' && 'error' in parsed) {
        parts.push(String((parsed as { error: unknown }).error));
      } else {
        parts.push(block.text.trim());
      }
    }
  }
  return redact(parts.join('; ') || 'OpenSEO MCP tool returned an error.', config);
}

function mapHttpStatusError(status: number, bodyText: string, config: OpenSeoConfig): AxiError {
  const safeBody = redact(bodyText.slice(0, 400).trim(), config);
  if (status === 401) {
    return new AxiError(
      `OpenSEO authentication failed (HTTP 401). ${safeBody || 'Check OPENSEO_API_KEY or Cloudflare Access credentials.'}`,
      'AUTH_ERROR',
      [SETUP_HINT],
    );
  }
  if (status === 403) {
    return new AxiError(
      `OpenSEO access forbidden (HTTP 403). ${safeBody || 'Your API key or organization access may have been revoked.'}`,
      'AUTH_ERROR',
      ['Verify workspace access in OpenSEO Settings -> API keys.'],
    );
  }
  if (status === 402) {
    return new AxiError(
      `OpenSEO credits or paid plan required (HTTP 402). ${safeBody}`,
      'API_ERROR',
    );
  }
  if (status === 429) {
    return new AxiError(
      `OpenSEO rate limit exceeded (HTTP 429). ${safeBody || 'Retry after a short delay.'}`,
      'RATE_LIMIT',
    );
  }
  return new AxiError(
    `OpenSEO MCP HTTP ${status}: ${safeBody || 'Request failed.'}`,
    'API_ERROR',
  );
}

function shouldRetryStatus(status: number): boolean {
  return status === 429 || status === 502 || status === 503 || status === 504;
}

/**
 * Streamable HTTP JSON-RPC 2.0 client for the OpenSEO MCP server (/mcp).
 *
 * This is the ONLY file in openseo-axi that calls fetch().
 */
export class OpenSeoMcpClient {
  private readonly config: OpenSeoConfig;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;
  private readonly userAgent: string;
  private nextId = 1;

  constructor(config: OpenSeoConfig, options: McpClientOptions = {}) {
    this.config = config;
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.timeoutMs = options.timeoutMs ?? 60_000;
    this.userAgent = `openseo-axi/${options.version ?? '0.1.0'}`;
  }

  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'User-Agent': this.userAgent,
    };
    if (this.config.apiKey) {
      headers.Authorization = `Bearer ${this.config.apiKey}`;
    }
    if (this.config.cfAccessClientId && this.config.cfAccessClientSecret) {
      headers['CF-Access-Client-Id'] = this.config.cfAccessClientId;
      headers['CF-Access-Client-Secret'] = this.config.cfAccessClientSecret;
    }
    return headers;
  }

  private async rpc<T>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const id = this.nextId++;
    const maxAttempts = 2;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);

      let res: Response;
      try {
        res = await this.fetchImpl(this.config.url, {
          method: 'POST',
          headers: this.buildHeaders(),
          body: JSON.stringify({
            jsonrpc: '2.0',
            id,
            method,
            params,
          }),
          signal: controller.signal,
        });
      } catch (err) {
        clearTimeout(timer);
        const rawMsg = err instanceof Error ? err.message : String(err);
        const safeMsg = redact(rawMsg, this.config);
        if (err instanceof Error && err.name === 'AbortError') {
          throw new AxiError(
            `Request to OpenSEO MCP timed out after ${this.timeoutMs}ms (${this.config.url}).`,
            'NETWORK_ERROR',
          );
        }
        throw new AxiError(
          `Failed to connect to OpenSEO MCP at ${this.config.url}: ${safeMsg}`,
          'NETWORK_ERROR',
          [SETUP_HINT],
        );
      }
      clearTimeout(timer);

      const contentType = res.headers.get('content-type') ?? '';
      const rawText = await res.text();

      if (!res.ok) {
        if (attempt < maxAttempts && shouldRetryStatus(res.status)) {
          const retryAfter = Number(res.headers.get('retry-after'));
          const waitMs =
            Number.isFinite(retryAfter) && retryAfter > 0
              ? Math.min(retryAfter * 1000, 3_000)
              : 500;
          await new Promise((resolve) => setTimeout(resolve, waitMs));
          continue;
        }
        throw mapHttpStatusError(res.status, rawText, this.config);
      }

      let payload: JsonRpcResponse<T> | null = null;
      if (contentType.includes('text/event-stream')) {
        payload = parseSseJson<T>(rawText, id);
      } else {
        try {
          payload = JSON.parse(rawText) as JsonRpcResponse<T>;
        } catch {
          throw new AxiError(
            `OpenSEO MCP returned non-JSON response: ${redact(rawText.slice(0, 200), this.config)}`,
            'API_ERROR',
          );
        }
      }

      if (!payload) {
        throw new AxiError('OpenSEO MCP returned an empty response.', 'API_ERROR');
      }

      if (payload.error) {
        throw new AxiError(
          `OpenSEO MCP error (${payload.error.code}): ${redact(payload.error.message, this.config)}`,
          'API_ERROR',
        );
      }

      return payload.result as T;
    }

    throw new AxiError('OpenSEO MCP request failed after retry.', 'API_ERROR');
  }

  async listTools(): Promise<McpToolInfo[]> {
    const result = await this.rpc<{ tools?: McpToolInfo[] }>('tools/list', {});
    return Array.isArray(result?.tools) ? result.tools : [];
  }

  async callToolRaw(name: string, args: Record<string, unknown> = {}): Promise<McpToolCallResult> {
    const result = await this.rpc<McpToolCallResult>('tools/call', {
      name,
      arguments: args,
    });
    if (result?.isError) {
      throw new AxiError(extractToolError(result, this.config), 'API_ERROR');
    }
    return result;
  }

  async callTool(name: string, args: Record<string, unknown> = {}): Promise<unknown> {
    const result = await this.callToolRaw(name, args);
    if (result?.structuredContent !== undefined) {
      return result.structuredContent;
    }
    const textBlock = result?.content?.find((b) => b.type === 'text' && typeof b.text === 'string');
    if (textBlock?.text !== undefined) {
      return parseMaybeJson(textBlock.text);
    }
    return result;
  }
}
