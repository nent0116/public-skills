#!/usr/bin/env node
import {
  ensureKnowledgeDatabaseSchema,
  getTitlePropertyName,
  readLocalDb,
  readPageMap,
  savePageMap,
  upsertPage,
} from "./notion_api.mjs";

function parseArgs(argv) {
  const args = {};
  for (const arg of argv) {
    if (arg === "--dry-run") args.dryRun = true;
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const databaseId = process.env.NOTION_DATABASE_ID;
if (!process.env.NOTION_TOKEN || !databaseId) {
  throw new Error("NOTION_TOKEN and NOTION_DATABASE_ID are required.");
}

const records = readLocalDb();
const titlePropertyName = await getTitlePropertyName(databaseId);
if (!args.dryRun) await ensureKnowledgeDatabaseSchema(databaseId);

let creates = 0;
let updates = 0;
const pageMap = readPageMap();

for (const record of records) {
  if (args.dryRun) {
    const existing = pageMap[record.id] ? "update-or-repair" : "create-or-update";
    if (existing === "update-or-repair") updates += 1;
    else creates += 1;
    continue;
  }
  const result = await upsertPage(databaseId, record, titlePropertyName);
  pageMap[record.id] = result.pageId;
  if (result.action === "create") creates += 1;
  else updates += 1;
}

if (!args.dryRun) savePageMap(pageMap);
console.log(`${args.dryRun ? "Dry run local-cache push" : "Pushed local cache to Notion"}: create=${creates}, update=${updates}, total=${records.length}`);
