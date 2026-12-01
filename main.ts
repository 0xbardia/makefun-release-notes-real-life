// Entry for make.fun's "Release Notes From Real Life" bounty
// (u-mgwals-release-notes-from-real-life-d5b2f040).
//
// Reads the single changelog line from LINE.txt next to this file and
// writes it to /output/entry.txt, byte for byte, with no trailing
// newline. The line is a release note for an everyday habit: the
// "diet starts Monday" loop. The gate allows at most 160 characters.
//
// Deterministic: fixed input file, no randomness, no clock, no network.
// The output directory can be overridden with OUTPUT_DIR for local runs.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const MAX_CHARS = 160;
const outDir = process.env.OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
const linePath = join(dirname(fileURLToPath(import.meta.url)), "LINE.txt");

const raw = readFileSync(linePath, "utf8");
const line = raw.replace(/\r?\n$/, "");

if (line.length < 1 || line.length > MAX_CHARS) {
  throw new Error(`Entry must be 1-${MAX_CHARS} characters, got ${line.length}`);
}
if (line.trim() === "" || line.includes("\n") || line.includes("\r")) {
  throw new Error("Entry must be one non-blank line");
}
if (/[^\x00-\x7F]/.test(line)) {
  throw new Error("Entry must be ASCII-only so chars and bytes agree");
}

mkdirSync(outDir, { recursive: true });
const tmpPath = `${outPath}.tmp`;
writeFileSync(tmpPath, line, "utf8");
renameSync(tmpPath, outPath);

const written = readFileSync(outPath);
if (!written.equals(Buffer.from(line, "utf8"))) {
  throw new Error("Verification failed: entry.txt does not match LINE.txt");
}
console.log(`Wrote ${written.length}-byte entry to ${outPath}`);
