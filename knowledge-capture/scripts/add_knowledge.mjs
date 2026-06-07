#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateRecord, validateDb } from "./validate_knowledge.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const captureRoot = path.resolve(__dirname, "..");
const skillsRoot = path.resolve(captureRoot, "..");
const vaultRoot = path.join(skillsRoot, "knowledge-vault");
const dbPath = process.env.KNOWLEDGE_DB_PATH || path.join(vaultRoot, "data", "knowledge.jsonl");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2);
    const value = argv[i + 1];
    if (!value || value.startsWith("--")) {
      args[key] = true;
    } else {
      args[key] = value;
      i += 1;
    }
  }
  return args;
}

function readExistingIds() {
  if (!fs.existsSync(dbPath)) return new Set();
  return new Set(fs.readFileSync(dbPath, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line).id));
}

function readRecord(args) {
  if (args.file) {
    return JSON.parse(fs.readFileSync(args.file, "utf8"));
  }
  if (args.json) {
    return JSON.parse(args.json);
  }
  throw new Error("Provide --file <record.json> or --json '<record>'");
}

const args = parseArgs(process.argv.slice(2));
const record = readRecord(args);
const seenIds = readExistingIds();
const errors = validateRecord(record, "new", seenIds);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

const line = `${JSON.stringify(record)}\n`;
if (args["dry-run"]) {
  console.log(line.trim());
  process.exit(0);
}

fs.appendFileSync(dbPath, line, "utf8");
const dbErrors = validateDb(dbPath);
if (dbErrors.length) {
  console.error(dbErrors.join("\n"));
  process.exit(1);
}
console.log(`Added ${record.id} to ${dbPath}`);
