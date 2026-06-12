# 公開Skill集

Codex / Claude Code / Claudeデスクトップアプリで再利用する公開Skill集です。

## Skill一覧

| Skill名 | 用途 |
| --- | --- |
| [`grok-x-search`](grok-x-search/README.md) | Grok API の `x_search` を使って、X/Twitter上の投稿・反応・論点を調査する |
| [`facebook-ad-video-analysis`](facebook-ad-video-analysis/SKILL.md) | Meta広告ライブラリURLから動画広告の構成・広告文・ナレーション・訴求を分析する |
| [`knowledge-vault`](knowledge-vault/README.md) | Notion同期を前提にしたKnowledge Vaultを検索・参照する |
| [`knowledge-capture`](knowledge-capture/README.md) | ノウハウをKnowledge Vaultへ追加し、Notionへ同期する |

## インストール手順

Codex と Claude Code では、使いたいSkillのフォルダをskillsフォルダへコピーしてください。

Codexの場合:

```text
~/.codex/skills/grok-x-search
~/.codex/skills/facebook-ad-video-analysis
~/.codex/skills/knowledge-vault
~/.codex/skills/knowledge-capture
```

Claude Codeの場合:

```text
~/.claude/skills/grok-x-search
~/.claude/skills/facebook-ad-video-analysis
~/.claude/skills/knowledge-vault
~/.claude/skills/knowledge-capture
```

コピー後、利用中のCodex / Claude Codeを再起動するとSkillが検出されます。

Claude Codeでは、Skillの `description` に基づいて自動的に読み込まれるほか、必要に応じて `/grok-x-search` のようにSkill名で明示できます。

ClaudeデスクトップアプリまたはClaude.aiで使う場合は、SkillフォルダをZIP化してClaudeの `Customize > Skills` からアップロードします。Claude Codeのようにローカルの `~/.claude/skills` へ置く方式ではなく、Claude本体のカスタムSkillとして登録する方式です。

Claude側で「コード実行とファイル作成」が有効になっている必要があります。アップロード後は、Skillをオンにしてから通常のチャットで「grok-x-searchを使って調査して」のように依頼します。

## 使い方のイメージ

このリポジトリのSkillは、広告調査・動画分析・保存・参照を分けて使う想定です。
同梱している `knowledge-vault/data/knowledge.jsonl` は公開用サンプルデータです。実運用のノウハウは `knowledge-capture` で追加してください。

### 1. Xでノウハウを調査する

`grok-x-search` を使って、X/Twitter上の実践ノウハウや投稿例を調査します。

```text
$grok-x-search を使って、直近1年のMeta広告のクリエイティブ運用ノウハウをXで調べて
```

### 2. Meta広告ライブラリの動画広告を分析する

`facebook-ad-video-analysis` を使って、Meta広告ライブラリURLから動画素材・代表フレーム・広告文を取得し、ナレーション書き起こしとクリエイティブ分析を行います。

```text
$facebook-ad-video-analysis を使って、このMeta広告ライブラリURLの動画広告を詳しく分析して
```

分析対象の例:

```text
https://www.facebook.com/ads/library/?id=1284235056509195
```

### 3. 調査結果をKnowledge Vaultへ保存する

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

### 4. 必要なときに保存済みノウハウを参照する

`knowledge-vault` を使って、保存済みノウハウを検索・要約します。

```text
$knowledge-vault を使って、新しいP-MAXキャンペーン案を設計して
```

この流れにすると、X調査で得た一時的な知見をNotionに蓄積し、後からCodex経由で再利用できます。

## Knowledge Vaultの構成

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

## 詳細情報

セットアップ方法、必要な環境変数、コマンド、運用手順は各Skill配下のREADMEを参照してください。

- [grok-x-search/README.md](grok-x-search/README.md)
- [facebook-ad-video-analysis/SKILL.md](facebook-ad-video-analysis/SKILL.md)
- [knowledge-vault/README.md](knowledge-vault/README.md)
- [knowledge-capture/README.md](knowledge-capture/README.md)

## 参考

- Claude Skillsの使い方: <https://support.claude.com/en/articles/12512180-use-skills-in-claude>
- Claude Skillsの概要: <https://claude.com/docs/skills/overview>
- Claude Code Skills: <https://docs.claude.com/en/docs/claude-code/skills>
