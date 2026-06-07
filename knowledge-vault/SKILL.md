---
name: knowledge-vault
description: Search and reference the Knowledge Vault: a local source-of-truth knowledge database designed to be synchronized to Notion for web viewing. Use when the user asks to recall, consult, compare, summarize, or apply stored know-how such as advertising operations, P-MAX, Meta Ads, BtoB lead generation, campaign design, creative refresh rules, measurement, or any future captured knowledge. This skill is read-only; use knowledge-capture when adding records or syncing the vault to Notion.
---

# Knowledge Vault

Use this skill to answer from the Knowledge Vault without changing it.

The local JSONL database is the source of truth. Notion is the expected synchronized web view. If the user asks where to browse the knowledge on the web, refer to the Notion database and explain that `knowledge-capture` performs the sync.

## Data Sources

- Primary DB: `data/knowledge.jsonl`
- Classification: `references/taxonomy.md`
- Source notes: `references/source-notes/`
- Notion schema reference: `notion/notion-schema.md`
- Web view: Notion database synchronized by `knowledge-capture`

## Search Workflow

1. Map the user's request to the three-level classification:
   - `domain`: broad domain, e.g. `広告`
   - `category`: platform or area, e.g. `Google広告`, `Meta`
   - `topic`: topic, e.g. `P-MAX`, `クリエイティブ`, `CAPI`
2. Search with `scripts/query_knowledge.mjs`.
3. Read the relevant source note only when the DB result is insufficient or the user needs deeper detail.
4. Answer with practical guidance, source URLs, confidence, and caveats.
5. If the user needs the web view updated, tell them to use `knowledge-capture` to sync Notion.
6. Do not modify the DB or sync Notion from this skill.

## Query Examples

```powershell
node C:\Users\shuta\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs --domain "広告" --category "Google広告" --topic "P-MAX"
node C:\Users\shuta\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs --domain "広告" --category "Google広告" --topic "P-MAX" --audience btob
node C:\Users\shuta\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs --domain "広告" --category "Meta" --topic "クリエイティブ"
node C:\Users\shuta\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs --q "Meta クリエイティブ 差し替え"
```

## Response Rules

- Prefer DB-backed recommendations over generic advice.
- Include source URLs when available.
- Mention `confidence` when the recommendation depends on weak or inferred sources.
- If no matching record exists, say so and suggest using `knowledge-capture` to add new knowledge.
- If the user expects a Notion page but the record is missing or stale, suggest running `knowledge-capture` Notion sync after adding/updating records.
- Keep BtoB, EC, D2C, and lead generation as filters, not classification branches.

## Classification Defaults

- P-MAX: `広告 > Google広告 > P-MAX`
- Meta creative: `広告 > Meta > クリエイティブ`
- Meta campaign structure: `広告 > Meta > キャンペーン設計`
- Meta ad set structure: `広告 > Meta > 広告セット設計`
- Meta measurement: `広告 > Meta > CAPI` or `広告 > Meta > オフラインCV`
