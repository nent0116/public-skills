# Public Skills

Codexで再利用する公開Skill集です。

## Skill一覧

| Skill | 用途 |
| --- | --- |
| [`grok-x-search`](grok-x-search/README.md) | Grok API の `x_search` を使って、X/Twitter上の投稿・反応・論点を調査する |
| [`knowledge-vault`](knowledge-vault/README.md) | Notion同期を前提にしたKnowledge Vaultを検索・参照する |
| [`knowledge-capture`](knowledge-capture/README.md) | ノウハウをKnowledge Vaultへ追加し、Notionへ同期する |

## インストール

使いたいSkillのフォルダを、Codexのskillsフォルダへコピーしてください。

例:

```text
~/.codex/skills/grok-x-search
~/.codex/skills/knowledge-vault
~/.codex/skills/knowledge-capture
```

コピー後、Codexを再起動するとSkillが検出されます。

## 使い方のイメージ

このリポジトリのSkillは、調査・保存・参照を分けて使う想定です。

### 1. Xでノウハウを調査する

`grok-x-search` を使って、X/Twitter上の実践ノウハウや投稿例を調査します。

```text
$grok-x-search を使って、直近1年のMeta広告のクリエイティブ運用ノウハウをXで調べて
```

### 2. 調査結果をKnowledge Vaultへ保存する

`knowledge-capture` を使って、調査結果を構造化し、ローカルDBへ追加します。
追加後、Notion APIでWeb参照用DBへ同期します。

```text
$knowledge-capture を使って、今調べたMeta広告ノウハウをKnowledge Vaultに追加してNotionへ同期して
```

保存先:

```text
knowledge-vault/data/knowledge.jsonl
```

同期先:

```text
NotionのKnowledge Vaultデータベース
```

### 3. 必要なときに保存済みノウハウを参照する

`knowledge-vault` を使って、保存済みノウハウを検索・要約します。

```text
$knowledge-vault を使って、新しいP-MAXキャンペーン案を設計して
```

この流れにすると、X調査で得た一時的な知見をNotionに蓄積し、後からCodex経由で再利用できます。

## Knowledge Vault構成

`knowledge-vault` と `knowledge-capture` はセットで使うSkillです。

```text
knowledge-vault/data/knowledge.jsonl
```

上記のローカルDBを正本とし、NotionはWeb参照用の同期ビューとして扱います。

```text
local knowledge.jsonl -> Notion
```

- `knowledge-vault`: 保存済みノウハウの検索・参照
- `knowledge-capture`: ノウハウの追加・検証・Notion同期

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

セットアップ方法、必要な環境変数、コマンド、運用手順は各Skill配下のREADMEを参照してください。

- [grok-x-search/README.md](grok-x-search/README.md)
- [knowledge-vault/README.md](knowledge-vault/README.md)
- [knowledge-capture/README.md](knowledge-capture/README.md)
