# Knowledge Capture Rules

## Source of Truth

The local JSONL database in `knowledge-vault/data/knowledge.jsonl` is the source of truth. Notion is a synchronized view, not the authoritative database.

## Classification

Use `domain > category > topic`.

Classifications are open-ended. Use the closest existing classification when it
accurately describes the record, but create a new `domain > category > topic`
combination when the knowledge does not naturally fit existing categories.

Current common classifications:

- `広告 > Google広告 > P-MAX`
- `広告 > Meta > クリエイティブ`
- `広告 > Meta > キャンペーン設計`
- `広告 > Meta > 広告セット設計`
- `広告 > Meta > CAPI`
- `広告 > Meta > オフラインCV`
- `広告 > Meta > Advantage+`
- `広告 > Meta > リターゲティング`

Examples of additional valid classifications:

- `広告 > Google広告 > 検索広告`
- `広告 > Google広告 > 自動入札`
- `広告 > Google広告 > ポリシー対応`
- `広告 > Yahoo広告 > アカウント運用`
- `広告 > PPCアフィリエイト > キーワードリサーチ`
- `広告 > PPCアフィリエイト > LP改善`
- `広告 > PPCアフィリエイト > 広告文`
- `広告 > PPCアフィリエイト > テスト出稿`
- `広告 > PPCアフィリエイト > メンテナンス`
- `広告 > PPCアフィリエイト > 案件選定`

Do not classify BtoB as a topic when the platform/topic is clear. For example:

- Correct: `広告 > Google広告 > P-MAX`, `audience: btob`
- Incorrect: `広告 > Google広告 > BtoB P-MAX`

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

Before adding a record:

1. Search by title keywords.
2. Search by classification and use case.
3. Search by source URL.

If an existing record has the same operational recommendation, update that record instead of adding a duplicate.

## IDs

Use stable lowercase IDs:

- `pmax-general-###`
- `pmax-btob-###`
- `meta-creative-###`
- `meta-campaign-###`
- `meta-measurement-###`
- `meta-offline-cv-###`

IDs must never be reused.

When creating a new classification, choose a stable lowercase ID prefix that
matches the category/topic, for example:

- `google-search-###`
- `google-automation-###`
- `google-policy-###`
- `yahoo-account-###`
- `ppc-keyword-###`
- `ppc-lp-###`
- `ppc-copy-###`
- `ppc-test-###`
- `ppc-maintenance-###`
- `ppc-offer-###`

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
