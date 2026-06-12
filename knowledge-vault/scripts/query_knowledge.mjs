#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  notionConfigured,
  queryAllRecords,
} from "./notion_api.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const skillRoot = path.resolve(__dirname, "..");
const dbPath = path.join(skillRoot, "data", "knowledge.jsonl");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
    } else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

function readLocalCache() {
  if (!fs.existsSync(dbPath)) throw new Error(`local knowledge cache not found: ${dbPath}`);
  const lines = fs.readFileSync(dbPath, "utf8").split(/\r?\n/).filter(Boolean);
  return lines.map((line, index) => {
    try {
      return JSON.parse(line);
    } catch (error) {
      throw new Error(`invalid JSONL at line ${index + 1}: ${error.message}`);
    }
  });
}

function notionEnvConfigured() {
  return Boolean(process.env.NOTION_TOKEN && process.env.NOTION_DATABASE_ID);
}

async function readRecords(args) {
  if (!args.local && notionConfigured()) {
    const { records } = await queryAllRecords(process.env.NOTION_DATABASE_ID);
    return { records, source: "Notion" };
  }
  if (!args.local && !notionEnvConfigured()) {
    console.error("Warning: NOTION_TOKEN or NOTION_DATABASE_ID is missing; reading stale local cache instead of the Notion source of truth.");
  }
  return { records: readLocalCache(), source: "local-cache" };
}

function norm(value) {
  return String(value ?? "").toLowerCase();
}

function contains(value, needle) {
  if (!needle) return true;
  return norm(value).includes(norm(needle));
}

function tagContains(values, needle) {
  if (!needle) return true;
  return Array.isArray(values) && values.some((value) => norm(value) === norm(needle) || norm(value).includes(norm(needle)));
}

function queryText(record) {
  return [
    record.id,
    record.title,
    record.domain,
    record.category,
    record.topic,
    record.audience,
    record.business_type,
    ...(record.use_case_tags ?? []),
    record.summary,
    record.recommended_action,
    record.caveats,
  ].join(" ");
}

function score(record, q) {
  if (!q) return 1;
  const terms = norm(q).split(/\s+/).filter(Boolean);
  const text = norm(queryText(record));
  let total = 0;
  for (const term of terms) {
    if (norm(record.title).includes(term)) total += 4;
    if (norm(record.domain).includes(term) || norm(record.category).includes(term) || norm(record.topic).includes(term)) total += 3;
    if (norm(record.summary).includes(term)) total += 2;
    if (text.includes(term)) total += 1;
  }
  return total;
}

function matches(record, args) {
  return contains(record.domain, args.domain)
    && contains(record.category, args.category)
    && contains(record.topic, args.topic)
    && contains(record.audience, args.audience)
    && contains(record.business_type, args["business-type"])
    && contains(record.confidence, args.confidence)
    && tagContains(record.use_case_tags, args["use-case"]);
}

function render(records, source) {
  if (records.length === 0) {
    console.log(`No matching knowledge records found in ${source}.`);
    return;
  }
  console.log(`Search source: ${source}`);
  console.log("");
  for (const record of records) {
    console.log(`## ${record.title}`);
    console.log("");
    console.log(`- ID: ${record.id}`);
    console.log(`- Classification: ${record.domain} > ${record.category} > ${record.topic}`);
    console.log(`- Audience: ${record.audience}; Business type: ${record.business_type}`);
    console.log(`- Use cases: ${(record.use_case_tags ?? []).join(", ")}`);
    console.log(`- Confidence: ${record.confidence}`);
    if (record.source_url) console.log(`- Source: ${record.source_url}`);
    if (record.source_date) console.log(`- Source date: ${record.source_date}`);
    console.log("");
    console.log(`Summary: ${record.summary}`);
    console.log("");
    console.log(`Recommended action: ${record.recommended_action}`);
    if (record.caveats) {
      console.log("");
      console.log(`Caveats: ${record.caveats}`);
    }
    if (record.related_source_note) {
      console.log("");
      console.log(`Source note: ${record.related_source_note}`);
    }
    console.log("");
  }
}

const args = parseArgs(process.argv.slice(2));
const limit = Number.parseInt(args.limit ?? "10", 10);
const { records, source } = await readRecords(args);
const results = records
  .filter((record) => matches(record, args))
  .map((record) => ({ record, relevance: score(record, args.q) }))
  .filter((item) => !args.q || item.relevance > 0)
  .sort((a, b) => b.relevance - a.relevance || String(a.record.id).localeCompare(String(b.record.id)))
  .slice(0, Number.isFinite(limit) ? limit : 10)
  .map((item) => item.record);

render(results, source);
