#!/usr/bin/env node
/**
 * Rebuild PWA / favicon rasters from static/icon.svg
 * Usage: npm run icons:pwa
 */
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const svg = readFileSync(join(root, 'static/icon.svg'));

const outs = [
	['static/favicon-32.png', 32],
	['static/favicon.ico', 32],
	['static/apple-touch-icon.png', 180],
	['static/icon-192.png', 192],
	['static/icon-512.png', 512]
];

for (const [rel, size] of outs) {
	await sharp(svg).resize(size, size).png().toFile(join(root, rel));
	console.log('wrote', rel);
}
