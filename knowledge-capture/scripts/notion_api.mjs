import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const captureRoot = path.resolve(__dirname, "..");
const skillsRoot = path.resolve(captureRoot, "..");
const vaultRoot = path.join(skillsRoot, "knowledge-vault");

export const defaultDbPath = process.env.KNOWLEDGE_DB_PATH || path.join(vaultRoot, "data", "knowledge.jsonl");
export const defaultMapPath = path.join(vaultRoot, "data", "notion-page-map.json");

const expectedProperties = {
  "Knowledge ID": { rich_text: {} },
  "Domain": { select: {} },
  "Category": { select: {} },
  "Topic": { select: {} },
  "Audience": { select: {} },
  "Business Type": { select: {} },
  "Use Cases": { multi_select: {} },
  "Confidence": { select: {} },
  "Source Type": { select: {} },
  "Source URL": { url: {} },
  "Source Date": { date: {} },
  "Summary": { rich_text: {} },
  "Recommended Action": { rich_text: {} },
  "Caveats": { rich_text: {} },
  "Related Source Note": { rich_text: {} },
  "Created At": { date: {} },
  "Updated At": { date: {} },
};

export function notionConfigured() {
  return Boolean(process.env.NOTION_TOKEN && process.env.NOTION_DATABASE_ID);
}

export function requireNotionConfig() {
  if (!process.env.NOTION_TOKEN) throw new Error("NOTION_TOKEN is required because Notion is the source of truth.");
  if (!process.env.NOTION_DATABASE_ID) throw new Error("NOTION_DATABASE_ID is required because Notion is the source of truth.");
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function readLocalDb(dbPath = defaultDbPath) {
  if (!fs.existsSync(dbPath)) return [];
  return fs.readFileSync(dbPath, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
}

export function writeLocalDb(records, dbPath = defaultDbPath) {
  const body = records.map((record) => JSON.stringify(record)).join("\n");
  fs.writeFileSync(dbPath, body ? `${body}\n` : "", "utf8");
}

export function readPageMap(mapPath = defaultMapPath) {
  if (!fs.existsSync(mapPath)) return {};
  return JSON.parse(fs.readFileSync(mapPath, "utf8"));
}

export function savePageMap(map, mapPath = defaultMapPath) {
  fs.writeFileSync(mapPath, `${JSON.stringify(map, null, 2)}\n`, "utf8");
}

export function upsertLocalMirror(record, dbPath = defaultDbPath) {
  const records = readLocalDb(dbPath);
  const index = records.findIndex((item) => item.id === record.id);
  if (index >= 0) records[index] = record;
  else records.push(record);
  records.sort((a, b) => String(a.id).localeCompare(String(b.id)));
  writeLocalDb(records, dbPath);
}

function plainText(items) {
  return (items ?? []).map((item) => item.plain_text ?? item.text?.content ?? "").join("");
}

function textChunks(text, size = 2000) {
  const chars = Array.from(String(text ?? ""));
  const chunks = [];
  for (let i = 0; i < chars.length; i += size) {
    chunks.push(chars.slice(i, i + size).join(""));
  }
  return chunks;
}

function rich(text) {
  const value = String(text ?? "");
  return { rich_text: value ? textChunks(value).map((content) => ({ text: { content } })) : [] };
}

function select(name) {
  return name ? { select: { name: String(name) } } : { select: null };
}

function date(start) {
  return start ? { date: { start: String(start) } } : { date: null };
}

export function recordToProperties(record, titlePropertyName = "Name") {
  return {
    [titlePropertyName]: { title: textChunks(record.title).map((content) => ({ text: { content } })) },
    "Knowledge ID": rich(record.id),
    "Domain": select(record.domain),
    "Category": select(record.category),
    "Topic": select(record.topic),
    "Audience": select(record.audience),
    "Business Type": select(record.business_type),
    "Use Cases": { multi_select: (record.use_case_tags ?? []).map((name) => ({ name: String(name) })) },
    "Confidence": select(record.confidence),
    "Source Type": select(record.source_type),
    "Source URL": record.source_url ? { url: record.source_url } : { url: null },
    "Source Date": date(record.source_date),
    "Summary": rich(record.summary),
    "Recommended Action": rich(record.recommended_action),
    "Caveats": rich(record.caveats),
    "Related Source Note": rich(record.related_source_note),
    "Created At": date(record.created_at),
    "Updated At": date(record.updated_at),
  };
}

export function pageToRecord(page, titlePropertyName) {
  const props = page.properties ?? {};
  const text = (name) => plainText(props[name]?.rich_text);
  const title = plainText(props[titlePropertyName]?.title);
  const selectName = (name) => props[name]?.select?.name ?? "";
  const dateStart = (name) => props[name]?.date?.start ?? "";
  return {
    id: text("Knowledge ID"),
    title,
    domain: selectName("Domain"),
    category: selectName("Category"),
    topic: selectName("Topic"),
    audience: selectName("Audience"),
    business_type: selectName("Business Type"),
    use_case_tags: (props["Use Cases"]?.multi_select ?? []).map((item) => item.name),
    source_type: selectName("Source Type"),
    source_url: props["Source URL"]?.url ?? "",
    source_date: dateStart("Source Date"),
    confidence: selectName("Confidence"),
    summary: text("Summary"),
    recommended_action: text("Recommended Action"),
    caveats: text("Caveats"),
    related_source_note: text("Related Source Note") || "Notion source record; related source note is not set.",
    created_at: dateStart("Created At") || page.created_time?.slice(0, 10) || "",
    updated_at: dateStart("Updated At") || page.last_edited_time?.slice(0, 10) || "",
  };
}

export async function notionRequest(pathname, options = {}) {
  requireNotionConfig();
  const response = await fetch(`https://api.notion.com/v1${pathname}`, {
    ...options,
    headers: {
      "Authorization": `Bearer ${process.env.NOTION_TOKEN}`,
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
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${JSON.stringify(body)}`);
  await sleep(350);
  return body;
}

export async function getDatabase(databaseId = process.env.NOTION_DATABASE_ID) {
  return notionRequest(`/databases/${databaseId}`, { method: "GET" });
}

export async function getTitlePropertyName(databaseId = process.env.NOTION_DATABASE_ID) {
  const body = await getDatabase(databaseId);
  const entry = Object.entries(body.properties ?? {}).find(([, property]) => property.type === "title");
  if (!entry) throw new Error("The Notion database has no title property.");
  return entry[0];
}

export async function ensureKnowledgeDatabaseSchema(databaseId = process.env.NOTION_DATABASE_ID) {
  const database = await getDatabase(databaseId);
  const missing = {};
  for (const [name, definition] of Object.entries(expectedProperties)) {
    if (!database.properties?.[name]) missing[name] = definition;
  }
  if (Object.keys(missing).length === 0) return { changed: false, added: [] };
  await notionRequest(`/databases/${databaseId}`, {
    method: "PATCH",
    body: JSON.stringify({ properties: missing }),
  });
  return { changed: true, added: Object.keys(missing) };
}

export async function findPage(databaseId, id) {
  const body = await notionRequest(`/databases/${databaseId}/query`, {
    method: "POST",
    body: JSON.stringify({
      filter: { property: "Knowledge ID", rich_text: { equals: String(id) } },
      page_size: 1,
    }),
  });
  return body.results?.find((page) => !page.archived)?.id ?? null;
}

export async function createPage(databaseId, record, titlePropertyName) {
  const body = await notionRequest("/pages", {
    method: "POST",
    body: JSON.stringify({
      parent: { database_id: databaseId },
      properties: recordToProperties(record, titlePropertyName),
    }),
  });
  return body.id;
}

export async function updatePage(pageId, record, titlePropertyName) {
  await notionRequest(`/pages/${pageId}`, {
    method: "PATCH",
    body: JSON.stringify({ properties: recordToProperties(record, titlePropertyName) }),
  });
}

export async function upsertPage(databaseId, record, titlePropertyName) {
  const pageId = await findPage(databaseId, record.id);
  if (pageId) {
    await updatePage(pageId, record, titlePropertyName);
    return { action: "update", pageId };
  }
  return { action: "create", pageId: await createPage(databaseId, record, titlePropertyName) };
}

export async function queryAllPages(databaseId = process.env.NOTION_DATABASE_ID) {
  const pages = [];
  let cursor;
  do {
    const body = await notionRequest(`/databases/${databaseId}/query`, {
      method: "POST",
      body: JSON.stringify({
        page_size: 100,
        ...(cursor ? { start_cursor: cursor } : {}),
      }),
    });
    pages.push(...(body.results ?? []).filter((page) => !page.archived));
    cursor = body.has_more ? body.next_cursor : null;
  } while (cursor);
  return pages;
}

export async function queryAllRecords(databaseId = process.env.NOTION_DATABASE_ID) {
  const titlePropertyName = await getTitlePropertyName(databaseId);
  const pages = await queryAllPages(databaseId);
  const records = pages.map((page) => pageToRecord(page, titlePropertyName)).filter((record) => record.id);
  const pageMap = Object.fromEntries(pages.map((page) => [plainText(page.properties?.["Knowledge ID"]?.rich_text), page.id]).filter(([id]) => id));
  return { records, pageMap };
}
