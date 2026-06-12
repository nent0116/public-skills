#!/usr/bin/env node
import fs from "node:fs";
import {
  defaultDbPath,
  defaultMapPath,
  ensureKnowledgeDatabaseSchema,
  getTitlePropertyName,
  readPageMap,
  savePageMap,
  upsertLocalMirror,
  upsertPage,
} from "./notion_api.mjs";
import { validateDb, validateRecord } from "./validate_knowledge.mjs";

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

function readRecord(args) {
  if (args.file) return JSON.parse(fs.readFileSync(args.file, "utf8"));
  if (args.json) return JSON.parse(args.json);
  throw new Error("Provide --file <record.json> or --json '<record>'");
}

const args = parseArgs(process.argv.slice(2));
const record = readRecord(args);
const errors = validateRecord(record, "input", new Set());
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

const databaseId = process.env.NOTION_DATABASE_ID;
if (!process.env.NOTION_TOKEN || !databaseId) {
  console.error("NOTION_TOKEN and NOTION_DATABASE_ID are required. Notion is the Knowledge Vault source of truth; local-only writes are disabled.");
  process.exit(1);
}

if (args["dry-run"]) {
  const titlePropertyName = await getTitlePropertyName(databaseId);
  console.log(JSON.stringify({ dry_run: true, database_id: databaseId, title_property: titlePropertyName, id: record.id }, null, 2));
  process.exit(0);
}

await ensureKnowledgeDatabaseSchema(databaseId);
const titlePropertyName = await getTitlePropertyName(databaseId);
const result = await upsertPage(databaseId, record, titlePropertyName);

const pageMap = readPageMap(defaultMapPath);
pageMap[record.id] = result.pageId;
savePageMap(pageMap, defaultMapPath);

upsertLocalMirror(record, defaultDbPath);
const dbErrors = validateDb(defaultDbPath);
if (dbErrors.length) {
  console.error(dbErrors.join("\n"));
  process.exit(1);
}

console.log(`${result.action === "create" ? "Created" : "Updated"} ${record.id} in Notion and refreshed local cache ${defaultDbPath}`);
