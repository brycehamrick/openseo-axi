#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { tryFastPath } from 'axi-sdk-js/fast-path';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

if (tryFastPath(process.argv.slice(2), { version: pkg.version })) {
  process.exit(0);
}

const { main } = await import('../dist/index.js');
await main();
