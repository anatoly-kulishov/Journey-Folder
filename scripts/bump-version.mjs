#!/usr/bin/env node
/**
 * Bump root package.json version.
 * Usage: node scripts/bump-version.mjs 0.0.2
 * Does not commit.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const next = process.argv[2];
if (!next || !/^\d+\.\d+\.\d+$/.test(next)) {
	console.error('Usage: npm run bump:version -- 0.0.2');
	process.exit(1);
}

function detectIndent(raw) {
	const match = raw.match(/^[ \t]+(?=")/m);
	return match ? match[0] : '\t';
}

const pkgPath = path.join(root, 'package.json');
const raw = readFileSync(pkgPath, 'utf8');
const indent = detectIndent(raw);
const data = JSON.parse(raw);
data.version = next;
writeFileSync(pkgPath, `${JSON.stringify(data, null, indent)}\n`);
console.log(`bumped package.json → ${next}`);
