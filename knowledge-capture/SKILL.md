---
name: knowledge-capture
description: Add, normalize, validate, and upsert knowledge records into the Notion-backed Knowledge Vault. Use when the user asks to add new know-how, save research findings, DB化する, capture notes, update the knowledge DB, validate stored knowledge, refresh the local cache from Notion, or migrate cached records. Notion is the source of truth; use knowledge-vault for read-only lookup.
---

# Knowledge Capture

Use this skill to mutate the shared Knowledge Vault in Notion.

Notion is the source of truth. The local JSONL file is only a cache for offline or fallback use. Do not treat local JSONL as authoritative when Notion credentials are available.

Notion-backed cache:

`C:\Users\shuta\.codex\skills\knowledge-vault\data\knowledge.jsonl`

## Write Workflow

1. Read `references/capture-rules.md`.
2. Search existing records with `knowledge-vault/scripts/query_knowledge.mjs`; it reads Notion first.
3. Decide whether the incoming knowledge updates an existing `Knowledge ID` or creates a new record.
4. Normalize the record to the JSON schema used by `scripts/validate_knowledge.mjs`.
5. Validate the record.
6. Upsert to Notion with `scripts/add_knowledge.mjs`.
7. Let `add_knowledge.mjs` update the local cache for that record after the Notion write succeeds.
8. For a full cache refresh, run `scripts/pull_notion.mjs`.

If `NOTION_TOKEN` or `NOTION_DATABASE_ID` is unavailable, do not write local-only records as if they are saved. Report that the Notion-backed vault cannot be mutated until credentials are available.

## Required Classification

Every record must use:

- `domain`
- `category`
- `topic`

P-MAX records must use:

- `domain: 広告`
- `category: Google広告`
- `topic: P-MAX`

BtoB, EC, D2C, and lead generation are filters, not classification branches. Use `audience`, `business_type`, and `use_case_tags`.

## Commands

Validate local cache:

```powershell
node C:\Users\shuta\.codex\skills\knowledge-capture\scripts\validate_knowledge.mjs
```

Upsert one record to Notion and refresh that local cache entry:

```powershell
node C:\Users\shuta\.codex\skills\knowledge-capture\scripts\add_knowledge.mjs --file C:\path\to\record.json
```

Pull Notion into the local cache:

```powershell
node C:\Users\shuta\.codex\skills\knowledge-capture\scripts\pull_notion.mjs
```

Legacy migration only: push local cache records to Notion:

```powershell
node C:\Users\shuta\.codex\skills\knowledge-capture\scripts\sync_notion.mjs
```

## Notion Requirements

- Set `NOTION_TOKEN`.
- Share the target Knowledge Vault database with the integration.
- Set `NOTION_DATABASE_ID`.
- Keep the properties defined in `knowledge-vault/notion/notion-schema.md`.

The scripts automatically add missing non-title properties when the integration has database-edit permission.
