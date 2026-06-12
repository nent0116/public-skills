# Knowledge Capture Rules

## Source of Truth

The Notion Knowledge Vault database is the source of truth.

The local JSONL file in `knowledge-vault/data/knowledge.jsonl` is only a cache. Use it for fallback, validation, or migration, but do not consider a record saved until the Notion upsert succeeds.

## Classification

Use `domain > category > topic`.

Classifications are open-ended. Use the closest existing classification when it accurately describes the record, but create a new `domain > category > topic` combination when the knowledge does not naturally fit existing categories.

Common classifications:

- `広告 > Google広告 > P-MAX`
- `広告 > Google広告 > 検索広告`
- `広告 > Google広告 > 自動入札`
- `広告 > Google広告 > 計測`
- `広告 > Meta > クリエイティブ`
- `広告 > Meta > キャンペーン設計`
- `広告 > Meta > 広告セット設計`
- `広告 > Meta > CAPI`
- `広告 > Meta > オフラインCV`
- `広告 > Meta > Advantage+`
- `広告 > Meta > リターゲティング`
- `広告 > Yahoo広告 > 検索広告`
- `広告 > Yahoo広告 > ディスプレイ広告`
- `広告 > LINE広告 > 計測`
- `広告 > TikTok広告 > クリエイティブ`
- `広告 > 運用型広告横断 > 動的広告`

Do not classify BtoB as a topic when the platform/topic is clear.

Correct:

- `広告 > Google広告 > P-MAX`, `audience: btob`

Incorrect:

- `広告 > Google広告 > BtoB P-MAX`

## Record Granularity

Create one record per actionable operational idea.

Good:

- "P-MAX initial launch should use CV maximization before tCPA when learning data is insufficient."
- "BtoB Meta Ads should send meeting/closed-won offline conversions back to Meta."

Too broad:

- "Meta Ads best practices."
- "P-MAX operations."

Too narrow:

- A record for every sentence of the same post.
- A duplicate record where only wording differs.

## Confidence

- `high`: direct source URL and clear recommendation, or official documentation.
- `medium`: useful source but partly inferred or context-dependent.
- `low`: supplementary source, weak evidence, or needs direct confirmation.

## Duplicate Handling

Before adding or updating a record:

1. Search Notion by title keywords.
2. Search Notion by classification and use case.
3. Search Notion by source URL.
4. If an existing record has the same operational recommendation, update that `Knowledge ID` instead of adding a duplicate.

## IDs

Use stable lowercase IDs:

- `pmax-general-###`
- `pmax-btob-###`
- `meta-creative-###`
- `meta-campaign-###`
- `meta-measurement-###`
- `meta-offline-cv-###`
- `google-search-###`
- `google-automation-###`
- `google-policy-###`
- `yahoo-account-###`
- `line-measurement-###`
- `tiktok-creative-###`
- `cross-dynamic-###`

IDs must never be reused for a different idea. Updating the same idea should keep the same ID.

## Required Fields

Every record must include:

- `id`
- `title`
- `domain`
- `category`
- `topic`
- `audience`
- `business_type`
- `use_case_tags`
- `source_type`
- `source_url`
- `source_date`
- `confidence`
- `summary`
- `recommended_action`
- `caveats`
- `related_source_note`
- `created_at`
- `updated_at`
