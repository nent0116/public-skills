# Knowledge Vault Taxonomy

Use three classification levels for every record:

- `domain`: broad domain, such as `広告`.
- `category`: platform or major area, such as `Google広告` or `Meta`.
- `topic`: operational topic, such as `P-MAX`, `クリエイティブ`, or `CAPI`.

Do not create separate classification branches for BtoB, EC, D2C, or lead generation. Express those with `audience`, `business_type`, and `use_case_tags`.

## Initial Classifications

| Domain | Category | Topic |
| --- | --- | --- |
| 広告 | Google広告 | P-MAX |
| 広告 | Meta | クリエイティブ |
| 広告 | Meta | キャンペーン設計 |
| 広告 | Meta | 広告セット設計 |
| 広告 | Meta | CAPI |
| 広告 | Meta | オフラインCV |
| 広告 | Meta | Advantage+ |
| 広告 | Meta | リターゲティング |

## Audience Values

- `general`: generally applicable.
- `btob`: BtoB/B2B or high-ticket lead generation.
- `ec`: ecommerce.
- `dtc`: D2C.
- `lead-gen`: lead generation.

## Business Type Values

- `any`
- `btob`
- `ec`
- `dtc`
- `b2b-saas`
- `lead-gen`

## Use Case Tags

- `campaign-design`
- `adset-design`
- `creative-refresh`
- `measurement`
- `budgeting`
- `lead-quality`
- `offline-cv`
- `signal-design`
- `bidding`
- `exclusion`
- `feed-optimization`
- `analysis`
- `retargeting`
- `advantage-plus`

## Confidence

- `high`: source URL and summary are clear, or the item is grounded in official documentation.
- `medium`: source is useful but partially inferred or secondary.
- `low`: supplementary candidate, weakly sourced, or needs direct confirmation before strong recommendations.
