---
name: knowledge-vault
description: Search and reference the Notion-backed Knowledge Vault. Use when the user asks to recall, consult, compare, summarize, or apply stored know-how such as advertising operations, P-MAX, Meta Ads, BtoB lead generation, campaign design, creative refresh rules, measurement, or any future captured knowledge. This skill is read-only; use knowledge-capture when adding or updating records.
---

# Knowledge Vault

Use this skill to answer from the Knowledge Vault without changing it.

Notion is the source of truth. The local JSONL file is a cache only. `scripts/query_knowledge.mjs` queries Notion first when `NOTION_TOKEN` and `NOTION_DATABASE_ID` are available, and falls back to the local cache only when credentials are missing or `--local` is explicitly passed.

## Data Sources

- Primary DB: Notion database from `NOTION_DATABASE_ID`
- Local cache: `data/knowledge.jsonl`
- Classification reference: `references/taxonomy.md`
- Source notes: `references/source-notes/`
- Notion schema reference: `notion/notion-schema.md`

## Search Workflow

1. Map the user's request to the three-level classification:
   - `domain`: broad domain, e.g. `広告`
   - `category`: platform or area, e.g. `Google広告`, `Meta`, `運用型広告横断`
   - `topic`: topic, e.g. `P-MAX`, `クリエイティブ`, `CAPI`
2. Search with `scripts/query_knowledge.mjs`.
3. Treat results marked `Search source: Notion` as authoritative.
4. If the script falls back to `local-cache`, state that Notion credentials were unavailable and the answer may be stale.
5. Read source notes only when the DB result is insufficient or the user needs deeper detail.
6. Answer with practical guidance, source URLs, confidence, and caveats.
7. Do not modify records from this skill.

## Query Examples

```powershell
node C:\Users\shuta\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs --domain "広告" --category "Google広告" --topic "P-MAX"
node C:\Users\shuta\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs --domain "広告" --category "Google広告" --topic "P-MAX" --audience btob
node C:\Users\shuta\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs --domain "広告" --category "Meta" --topic "クリエイティブ"
node C:\Users\shuta\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs --q "Meta クリエイティブ 疲弊"
```

Force local cache only:

```powershell
node C:\Users\shuta\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs --local --q "P-MAX"
```

## Response Rules

- Prefer Notion-backed recommendations over generic advice.
- Include source URLs when available.
- Mention `confidence` when the recommendation depends on weak or inferred sources.
- If no matching record exists in Notion, say so and suggest using `knowledge-capture` to add it.
- Keep BtoB, EC, D2C, and lead generation as filters, not classification branches.

## Classification Defaults

- P-MAX: `広告 > Google広告 > P-MAX`
- Meta creative: `広告 > Meta > クリエイティブ`
- Meta campaign structure: `広告 > Meta > キャンペーン設計`
- Meta ad set structure: `広告 > Meta > 広告セット設計`
- Meta measurement: `広告 > Meta > CAPI` or `広告 > Meta > オフラインCV`
