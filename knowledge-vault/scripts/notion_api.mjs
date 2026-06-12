export function notionConfigured() {
  return Boolean(process.env.NOTION_TOKEN && process.env.NOTION_DATABASE_ID);
}

function requireNotionConfig() {
  if (!process.env.NOTION_TOKEN) throw new Error("NOTION_TOKEN is required because Notion is the source of truth.");
  if (!process.env.NOTION_DATABASE_ID) throw new Error("NOTION_DATABASE_ID is required because Notion is the source of truth.");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function plainText(items) {
  return (items ?? []).map((item) => item.plain_text ?? item.text?.content ?? "").join("");
}

function pageToRecord(page, titlePropertyName) {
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

async function notionRequest(pathname, options = {}) {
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

async function getDatabase(databaseId = process.env.NOTION_DATABASE_ID) {
  return notionRequest(`/databases/${databaseId}`, { method: "GET" });
}

async function getTitlePropertyName(databaseId = process.env.NOTION_DATABASE_ID) {
  const body = await getDatabase(databaseId);
  const entry = Object.entries(body.properties ?? {}).find(([, property]) => property.type === "title");
  if (!entry) throw new Error("The Notion database has no title property.");
  return entry[0];
}

async function queryAllPages(databaseId = process.env.NOTION_DATABASE_ID) {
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
