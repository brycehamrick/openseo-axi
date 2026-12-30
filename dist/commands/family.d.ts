import type { FamilySpec } from '../data/catalog.js';
export declare function makeFamilyHandler(family: FamilySpec): (argv: string[]) => Promise<string | Record<string, unknown>>;
