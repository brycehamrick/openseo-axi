import { type AxiCliOptions } from 'axi-sdk-js';
export declare const COMMAND_NAMES: readonly string[];
export declare const COMMAND_HELP: Record<string, string>;
export declare const TOP_LEVEL_HELP: string;
export declare function buildCliConfig(argv?: string[]): AxiCliOptions;
export declare function main(argv?: string[]): Promise<void>;
