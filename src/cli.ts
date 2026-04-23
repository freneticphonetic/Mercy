#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { compileMercy } from "./index.js";

const [, , input, ...rest] = process.argv;

if (!input) {
  console.error("Usage: mercy <input.mercy> [--out output.js] [--canonical canonical.mercy]");
  process.exit(1);
}

let outPath: string | undefined;
let canonicalPath: string | undefined;

for (let i = 0; i < rest.length; i += 1) {
  if (rest[i] === "--out") outPath = rest[i + 1];
  if (rest[i] === "--canonical") canonicalPath = rest[i + 1];
}

const source = fs.readFileSync(input, "utf8");
const result = compileMercy(source);

if (canonicalPath) {
  fs.mkdirSync(path.dirname(canonicalPath), { recursive: true });
  fs.writeFileSync(canonicalPath, `${result.canonical}\n`, "utf8");
}

if (outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, result.javascript, "utf8");
} else {
  process.stdout.write(result.javascript);
}
