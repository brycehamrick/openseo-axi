export declare const DEFAULT_OPENSEO_URL = "https://app.openseo.so/mcp";
export declare const API_KEY_PREFIX = "oseo_";
/**
 * Loads a simple KEY=VALUE .env file from cwd if present without overwriting
 * variables already set in process.env.
 */
export declare function loadDotEnv(cwd?: string): void;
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
export declare const SETUP_HINT = "Set OPENSEO_API_KEY (from OpenSEO Settings -> API keys), or set OPENSEO_NO_AUTH=1 for self-hosted local_noauth deployments. See README.md for setup.";
export declare function validateEndpointUrl(rawUrl: string): string;
export declare function redact(text: string, config?: Partial<OpenSeoConfig>): string;
export declare function loadConfig(options?: LoadConfigOptions): OpenSeoConfig;
