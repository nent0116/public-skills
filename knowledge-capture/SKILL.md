---
name: knowledge-capture
description: Add, normalize, validate, and sync knowledge records into the Notion-synced Knowledge Vault. Use when the user asks to add new know-how, save research findings, DB化する, capture notes, update the knowledge DB, validate stored knowledge, or sync records to Notion through the Notion API. This skill treats Notion sync as the standard post-write step; use knowledge-vault for read-only lookup.
---

# Knowledge Capture

Use this skill to mutate the shared Knowledge Vault database and sync it to Notion.

The local JSONL database is the source of truth. Notion is the expected web view. After adding or updating records, validate the database and sync to Notion unless the user explicitly asks not to sync or Notion credentials are unavailable.

Shared DB:

`C:\Users\shuta\.codex\skills\knowledge-vault\data\knowledge.jsonl`

## Write Workflow

1. Read `references/capture-rules.md`.
2. Search existing records with `knowledge-vault/scripts/query_knowledge.mjs` to detect duplicates.
3. Decide whether the incoming knowledge updates an existing record or adds a new one.
4. Normalize the record to the JSONL schema.
5. Validate with `scripts/validate_knowledge.mjs`.
6. Add with `scripts/add_knowledge.mjs`.
7. Run `scripts/sync_notion.mjs --dry-run`.
8. If `NOTION_TOKEN` and `NOTION_DATABASE_ID` are available, run `scripts/sync_notion.mjs`.
9. If Notion credentials are unavailable, report that the local DB was updated and Notion sync is pending.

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

Validate:

```powershell
node C:\Users\shuta\.codex\skills\knowledge-capture\scripts\validate_knowledge.mjs
```

Add from a JSON file:

```powershell
node C:\Users\shuta\.codex\skills\knowledge-capture\scripts\add_knowledge.mjs --file C:\path\to\record.json
```

Dry-run Notion sync:

```powershell
node C:\Users\shuta\.codex\skills\knowledge-capture\scripts\sync_notion.mjs --dry-run
```

Sync to Notion:

```powershell
$env:NOTION_TOKEN="secret_xxx"
$env:NOTION_DATABASE_ID="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
node C:\Users\shuta\.codex\skills\knowledge-capture\scripts\sync_notion.mjs
```

## Notion Requirements

- Create a Notion integration and set `NOTION_TOKEN`.
- Share the target Knowledge Vault database with the integration.
- Set `NOTION_DATABASE_ID`.
- Create the properties defined in `knowledge-vault/notion/notion-schema.md`.

The v1 sync direction is local DB to Notion only. Notion sync is part of the normal capture workflow, not a separate optional maintenance task.
