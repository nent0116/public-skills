# Public Skills

Codex / Claude Code / Claudeデスクトップアプリで再利用する公開Skill集です。

## Skill一覧

| Skill | 用途 |
| --- | --- |
| [`grok-x-search`](grok-x-search/README.md) | Grok API の `x_search` を使って、X/Twitter上の投稿・反応・論点を調査する |
| [`knowledge-vault`](knowledge-vault/README.md) | Notion同期を前提にしたKnowledge Vaultを検索・参照する |
| [`knowledge-capture`](knowledge-capture/README.md) | ノウハウをKnowledge Vaultへ追加し、Notionへ同期する |

## インストール

Codex と Claude Code では、使いたいSkillのフォルダをskillsフォルダへコピーしてください。

Codexの場合:

```text
~/.codex/skills/grok-x-search
~/.codex/skills/knowledge-vault
~/.codex/skills/knowledge-capture
```

Claude Codeの場合:

```text
~/.claude/skills/grok-x-search
~/.claude/skills/knowledge-vault
~/.claude/skills/knowledge-capture
```

コピー後、利用中のCodex / Claude Codeを再起動するとSkillが検出されます。

Claude Codeでは、Skillの `description` に基づいて自動的に読み込まれるほか、必要に応じて `/grok-x-search` のようにSkill名で明示できます。

ClaudeデスクトップアプリまたはClaude.aiで使う場合は、SkillフォルダをZIP化してClaudeの `Customize > Skills` からアップロードします。Claude Codeのようにローカルの `~/.claude/skills` へ置く方式ではなく、Claude本体のCustom Skillsとして登録する方式です。

Claude側でCode execution and file creationが有効になっている必要があります。アップロード後は、Skillをオンにしてから通常のチャットで「grok-x-searchを使って調査して」のように依頼します。

## 使い方のイメージ

このリポジトリのSkillは、調査・保存・参照を分けて使う想定です。
同梱している `knowledge-vault/data/knowledge.jsonl` は公開用サンプルデータです。実運用のノウハウは `knowledge-capture` で追加してください。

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

## 参考

- Claude Skills: <https://support.claude.com/en/articles/12512180-use-skills-in-claude>
- Claude Skills overview: <https://claude.com/docs/skills/overview>
- Claude Code Skills: <https://docs.claude.com/en/docs/claude-code/skills>
