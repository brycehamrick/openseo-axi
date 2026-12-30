import type { ParamSpec } from '../lib/args.js';
export interface SubcommandSpec {
    name: string;
    tool: string;
    description: string;
    params: readonly ParamSpec[];
    spendsCredits?: boolean;
    destructive?: boolean;
    confirmReason?: string;
}
export interface FamilySpec {
    name: string;
    description: string;
    subcommands: readonly SubcommandSpec[];
}
export declare const COMMAND_FAMILIES: readonly FamilySpec[];
export declare const FAMILY_MAP: Map<string, FamilySpec>;
