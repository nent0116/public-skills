#!/usr/bin/env node
import {
  defaultDbPath,
  defaultMapPath,
  queryAllRecords,
  savePageMap,
  writeLocalDb,
} from "./notion_api.mjs";
import { validateRecord } from "./validate_knowledge.mjs";

function parseArgs(argv) {
  const args = {};
  for (const arg of argv) {
    if (arg === "--dry-run") args.dryRun = true;
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const { records, pageMap } = await queryAllRecords(process.env.NOTION_DATABASE_ID);
records.sort((a, b) => String(a.id).localeCompare(String(b.id)));

const errors = validateRecords(records);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

if (args.dryRun) {
  console.log(`Dry run Notion pull: records=${records.length}, target=${defaultDbPath}`);
  process.exit(0);
}

writeLocalDb(records, defaultDbPath);
savePageMap(pageMap, defaultMapPath);

console.log(`Pulled ${records.length} Notion records into local cache ${defaultDbPath}`);

function validateRecords(recordsToValidate) {
  const seenIds = new Set();
  const validationErrors = [];
  recordsToValidate.forEach((record, index) => {
    validationErrors.push(...validateRecord(record, index + 1, seenIds));
  });
  return validationErrors;
}
