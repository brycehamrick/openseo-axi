import { type OpenSeoConfig } from '../lib/env.js';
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
/**
 * Streamable HTTP JSON-RPC 2.0 client for the OpenSEO MCP server (/mcp).
 *
 * This is the ONLY file in openseo-axi that calls fetch().
 */
export declare class OpenSeoMcpClient {
    private readonly config;
    private readonly fetchImpl;
    private readonly timeoutMs;
    private readonly userAgent;
    private nextId;
    constructor(config: OpenSeoConfig, options?: McpClientOptions);
    private buildHeaders;
    private rpc;
    listTools(): Promise<McpToolInfo[]>;
    callToolRaw(name: string, args?: Record<string, unknown>): Promise<McpToolCallResult>;
    callTool(name: string, args?: Record<string, unknown>): Promise<unknown>;
}
