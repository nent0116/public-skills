# knowledge-vault

Notion連携を前提にしたKnowledge Vaultの読み取り用Skillです。

## 役割

`knowledge-vault` は、保存済みノウハウを検索し、必要に応じて要約します。Notionを正本として扱います。`data/knowledge.jsonl` のローカルJSONLファイルはキャッシュです。Notionから更新済みでない限り、古い可能性があるものとして扱ってください。

記録の追加や更新には `knowledge-capture` を使ってください。

## 必要条件

- Node.js 18+
- `NOTION_TOKEN`
- `NOTION_DATABASE_ID`
- Notion連携に対象データベースへのアクセス権があること

## 検索

Notionを優先して検索する:

```powershell
node scripts/query_knowledge.mjs --q "P-MAX"
```

分類で絞り込む:

```powershell
node scripts/query_knowledge.mjs --domain "広告" --category "Google広告" --topic "P-MAX"
```

ローカルキャッシュだけを検索する:

```powershell
node scripts/query_knowledge.mjs --local --q "P-MAX"
```

エージェントの作業手順は `SKILL.md`、データベース構造は `notion/notion-schema.md` を参照してください。
