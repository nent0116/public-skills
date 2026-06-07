#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const captureRoot = path.resolve(__dirname, "..");
const skillsRoot = path.resolve(captureRoot, "..");
const vaultRoot = path.join(skillsRoot, "knowledge-vault");
const dbPath = process.env.KNOWLEDGE_DB_PATH || path.join(vaultRoot, "data", "knowledge.jsonl");
const mapPath = path.join(vaultRoot, "data", "notion-page-map.json");

function parseArgs(argv) {
  const args = {};
  for (const arg of argv) {
    if (arg === "--dry-run") args.dryRun = true;
  }
  return args;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readDb() {
  return fs.readFileSync(dbPath, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
}

function readMap() {
  if (!fs.existsSync(mapPath)) return {};
  return JSON.parse(fs.readFileSync(mapPath, "utf8"));
}

function saveMap(map) {
  fs.writeFileSync(mapPath, `${JSON.stringify(map, null, 2)}\n`, "utf8");
}

function rich(text) {
  const value = String(text ?? "");
  return { rich_text: value ? [{ text: { content: value.slice(0, 2000) } }] : [] };
}

function properties(record, titlePropertyName = "Name") {
  return {
    [titlePropertyName]: { title: [{ text: { content: record.title } }] },
    "Knowledge ID": rich(record.id),
    "Domain": { select: { name: record.domain } },
    "Category": { select: { name: record.category } },
    "Topic": { select: { name: record.topic } },
    "Audience": { select: { name: record.audience } },
    "Business Type": { select: { name: record.business_type } },
    "Use Cases": { multi_select: (record.use_case_tags ?? []).map((name) => ({ name })) },
    "Confidence": { select: { name: record.confidence } },
    "Source Type": { select: { name: record.source_type } },
    "Source URL": record.source_url ? { url: record.source_url } : { url: null },
    "Source Date": record.source_date ? { date: { start: record.source_date } } : { date: null },
    "Summary": rich(record.summary),
    "Recommended Action": rich(record.recommended_action),
    "Caveats": rich(record.caveats),
    "Updated At": { date: { start: record.updated_at } },
  };
}

async function notionRequest(pathname, options = {}) {
  const token = process.env.NOTION_TOKEN;
  if (!token) throw new Error("NOTION_TOKEN is required");
  const response = await fetch(`https://api.notion.com/v1${pathname}`, {
    ...options,
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
      "Notion-Version": "2022-06-28",
      ...(options.headers ?? {}),
    },
  });
  if (response.status === 429) {
    const retryAfter = Number(response.headers.get("Retry-After") ?? "1");
    await sleep(Math.max(retryAfter * 1000, 1000));
    return notionRequest(pathname, options);
  }
  const text = await response.text();
  const body = text ? JSON.parse(text) : {};
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}: ${JSON.stringify(body)}`);
  }
  await sleep(350);
  return body;
}

async function getTitlePropertyName(databaseId) {
  const body = await notionRequest(`/databases/${databaseId}`, { method: "GET" });
  const entry = Object.entries(body.properties ?? {}).find(([, property]) => property.type === "title");
  if (!entry) throw new Error("The Notion database has no title property.");
  return entry[0];
}

async function findPage(databaseId, record) {
  const body = await notionRequest(`/databases/${databaseId}/query`, {
    method: "POST",
    body: JSON.stringify({
      filter: {
        property: "Knowledge ID",
        rich_text: { equals: record.id },
      },
      page_size: 1,
    }),
  });
  return body.results?.[0]?.id ?? null;
}

async function createPage(databaseId, record, titlePropertyName) {
  const body = await notionRequest("/pages", {
    method: "POST",
    body: JSON.stringify({
      parent: { database_id: databaseId },
      properties: properties(record, titlePropertyName),
    }),
  });
  return body.id;
}

async function updatePage(pageId, record, titlePropertyName) {
  await notionRequest(`/pages/${pageId}`, {
    method: "PATCH",
    body: JSON.stringify({ properties: properties(record, titlePropertyName) }),
  });
}

const args = parseArgs(process.argv.slice(2));
const databaseId = process.env.NOTION_DATABASE_ID;
if (!databaseId && !args.dryRun) {
  throw new Error("NOTION_DATABASE_ID is required");
}

const records = readDb();
const pageMap = readMap();
let creates = 0;
let updates = 0;
const titlePropertyName = args.dryRun ? "Name" : await getTitlePropertyName(databaseId);

for (const record of records) {
  if (args.dryRun) {
    if (pageMap[record.id]) updates += 1;
    else creates += 1;
    continue;
  }
  let pageId = pageMap[record.id];
  if (!pageId) pageId = await findPage(databaseId, record);
  if (pageId) {
    await updatePage(pageId, record, titlePropertyName);
    pageMap[record.id] = pageId;
    updates += 1;
  } else {
    pageMap[record.id] = await createPage(databaseId, record, titlePropertyName);
    creates += 1;
  }
}

if (!args.dryRun) saveMap(pageMap);
console.log(`${args.dryRun ? "Dry run" : "Synced"}: create=${creates}, update=${updates}, total=${records.length}`);
