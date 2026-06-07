# Notion Database Schema

Create a Notion database named `Knowledge Vault` with these properties.

| Property | Type |
| --- | --- |
| Name | Title |
| Knowledge ID | Rich text |
| Domain | Select |
| Category | Select |
| Topic | Select |
| Audience | Select |
| Business Type | Select |
| Use Cases | Multi-select |
| Confidence | Select |
| Source Type | Select |
| Source URL | URL |
| Source Date | Date |
| Summary | Rich text |
| Recommended Action | Rich text |
| Caveats | Rich text |
| Updated At | Date |

The sync script treats `Knowledge ID` as the stable unique key.

The title property may be named `Name`, `名前`, or another Notion title property name. The sync script detects the database title property automatically.

Use a text property for `Knowledge ID`, not a number property. Knowledge IDs are stable human-readable strings such as `pmax-btob-001` or `meta-creative-001`. The sync script queries this property with Notion's rich text equality filter.

Environment variables:

- `NOTION_TOKEN`: Notion internal integration secret.
- `NOTION_DATABASE_ID`: target database ID.

The v1 sync direction is local JSONL to Notion only. Do not treat Notion as the source of truth.
