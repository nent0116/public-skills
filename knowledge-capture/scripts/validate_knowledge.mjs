#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const captureRoot = path.resolve(__dirname, "..");
const skillsRoot = path.resolve(captureRoot, "..");
const vaultRoot = path.join(skillsRoot, "knowledge-vault");
const dbPath = process.env.KNOWLEDGE_DB_PATH || path.join(vaultRoot, "data", "knowledge.jsonl");

const allowed = {
  confidence: new Set(["high", "medium", "low"]),
  audience: new Set(["general", "btob", "ec", "dtc", "lead-gen"]),
  business_type: new Set(["any", "btob", "ec", "dtc", "b2b-saas", "lead-gen"]),
  source_type: new Set(["x_post", "official", "synthesis", "article", "internal"]),
};

const requiredFields = [
  "id",
  "title",
  "domain",
  "category",
  "topic",
  "audience",
  "business_type",
  "use_case_tags",
  "source_type",
  "source_date",
  "confidence",
  "summary",
  "recommended_action",
  "caveats",
  "related_source_note",
  "created_at",
  "updated_at",
];

export function parseJsonl(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`DB not found: ${filePath}`);
  }
  return fs.readFileSync(filePath, "utf8").split(/\r?\n/).filter(Boolean).map((line, index) => {
    try {
      return { record: JSON.parse(line), line: index + 1 };
    } catch (error) {
      return { error: `line ${index + 1}: invalid JSON: ${error.message}` };
    }
  });
}

export function validateRecord(record, line, seenIds = new Set()) {
  const errors = [];
  for (const field of requiredFields) {
    if (record[field] === undefined || record[field] === null || record[field] === "") {
      errors.push(`line ${line}: missing ${field}`);
    }
  }
  if (seenIds.has(record.id)) errors.push(`line ${line}: duplicate id ${record.id}`);
  seenIds.add(record.id);
  for (const [field, values] of Object.entries(allowed)) {
    if (record[field] && !values.has(record[field])) errors.push(`line ${line}: invalid ${field} ${record[field]}`);
  }
  if (!Array.isArray(record.use_case_tags)) errors.push(`line ${line}: use_case_tags must be an array`);
  if (record.source_type !== "internal" && !record.source_url) errors.push(`line ${line}: source_url is required for non-internal records`);
  return errors;
}

export function validateDb(filePath = dbPath) {
  const parsed = parseJsonl(filePath);
  const seenIds = new Set();
  const errors = [];
  for (const item of parsed) {
    if (item.error) {
      errors.push(item.error);
    } else {
      errors.push(...validateRecord(item.record, item.line, seenIds));
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const errors = validateDb();
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  console.log(`OK: ${dbPath}`);
}
