# knowledge-capture

Notion連携を前提にしたKnowledge Vaultへの書き込み用Skillです。

## 役割

`knowledge-capture` は、ノウハウの記録を正規化し、Notion上のKnowledge Vaultへ追加または更新します。Notionを正本として扱います。`knowledge-vault/data/knowledge.jsonl` のローカルJSONLファイルは、フォールバックとオフライン確認用のキャッシュです。

読み取り専用の検索には `knowledge-vault` を使ってください。

## 必要条件

- Node.js 18+
- `NOTION_TOKEN`
- `NOTION_DATABASE_ID`
- Notion連携に対象データベースへのアクセス権があること

## よく使うコマンド

1件の記録をNotionへ追加または更新する:

```powershell
node scripts/add_knowledge.mjs --file C:\path\to\record.json
```

書き込み内容を事前確認する:

```powershell
node scripts/add_knowledge.mjs --file C:\path\to\record.json --dry-run
```

Notionの内容をローカルキャッシュへ取り込む:

```powershell
node scripts/pull_notion.mjs
```

ローカルキャッシュを検証する:

```powershell
node scripts/validate_knowledge.mjs
```

移行または修復が必要な場合に限り、ローカルキャッシュをNotionへ同期する:

```powershell
node scripts/sync_notion.mjs
```

エージェントの作業手順は `SKILL.md`、データベース構造は `../knowledge-vault/notion/notion-schema.md` を参照してください。
