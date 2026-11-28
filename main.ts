// news-image-20261128 entry (Node 22, standard library only).
// The entry is the pre-rendered image entry.png beside this file: the program
// copies it to the grader's output directory. Copying the same file on every
// run guarantees both runs write identical bytes.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

const source = new URL("./entry.png", import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

// Gate limits, checked locally so a bad image is caught before submit:
// at most 1 MiB, at most 1024x1024 pixels, a whole PNG.
const bytes = readFileSync(source);
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = pngMagic.every((v, i) => bytes[i] === v);
if (!isPng) {
  console.error("entry.png is not a PNG file");
  process.exit(1);
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
const problems: string[] = [];
if (bytes.length > MAX_BYTES) problems.push(`entry.png is ${bytes.length} bytes (max ${MAX_BYTES})`);
if (width > MAX_SIDE || height > MAX_SIDE) problems.push(`entry.png is ${width}x${height} pixels (max ${MAX_SIDE}x${MAX_SIDE})`);
// The gate reads the whole image: a PNG without its IEND end marker is refused.
if (bytes.lastIndexOf(Buffer.from("IEND")) < 0) {
  problems.push("entry.png has no IEND end marker (truncated file)");
}
if (problems.length > 0) {
  for (const p of problems) console.error(p);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
console.log(`copied entry.png (${bytes.length} bytes, ${width}x${height}) -> ${target}`);
