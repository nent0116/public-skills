# Public Skills

Codexで再利用する公開Skill集です。

## Skill一覧

| Skill | 役割 |
| --- | --- |
| `knowledge-vault` | Notion同期を前提にしたKnowledge Vaultを検索・参照する読み取り専用Skill |
| `knowledge-capture` | ノウハウの追加、検証、Notion同期を行う書き込み用Skill |

## 全体設計

`knowledge-vault` がローカルDBの正本を持ちます。

```text
knowledge-vault/data/knowledge.jsonl
```

`knowledge-capture` は、そのDBへノウハウを追加・更新し、必要に応じてNotionへ同期します。

同期方向は一方向です。

```text
local knowledge.jsonl -> Notion
```

NotionはWeb参照用の同期ビューとして扱い、正本はローカルDBです。`knowledge-vault` はこのNotion同期済みKnowledge Vaultの参照側、`knowledge-capture` は追加・同期側です。

## 分類方針

ノウハウは3階層で分類します。

```text
domain > category > topic
```

例:

```text
広告 > Google広告 > P-MAX
広告 > Meta > クリエイティブ
広告 > Meta > キャンペーン設計
```

BtoB、EC、D2C、リード獲得などは分類階層にはせず、`audience`、`business_type`、`use_case_tags` などのフィルタで管理します。

## 詳細

各Skillのセットアップ方法、コマンド、運用手順は各ディレクトリ配下のREADMEを参照してください。

- [knowledge-vault/README.md](knowledge-vault/README.md)
- [knowledge-capture/README.md](knowledge-capture/README.md)
