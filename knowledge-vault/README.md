# knowledge-vault

蓄積済みノウハウを検索・参照する読み取り専用Skillです。Notion同期を前提にしたKnowledge Vaultの参照側です。

## 役割

`knowledge-vault` は、ローカルDBに保存されたノウハウを検索し、実務で使える形に要約して返します。

ローカルDBが正本で、NotionはWeb参照用の同期ビューです。

このSkillはDBを変更しません。  
ノウハウの追加・更新・Notion同期は `knowledge-capture` を使います。

## インストール

`knowledge-vault` フォルダごと、利用するエージェントのskillsフォルダへコピーしてください。

Codexの場合:

```text
~/.codex/skills/knowledge-vault
```

Claude Codeの場合:

```text
~/.claude/skills/knowledge-vault
```

コピー後、利用中のCodex / Claude Codeを再起動するとSkillが検出されます。

## 使い方

例:

```text
$knowledge-vault を使って、BtoB向けP-MAXの運用ルールをまとめて
$knowledge-vault を使って、Meta広告のクリエイティブ差し替えルールを探して
$knowledge-vault を使って、Meta広告のCAPIとオフラインCVの推奨事項を比較して
```

## Claude Codeで使う場合

Claude Codeでは `description` に基づいて自動的に読み込まれます。明示して使う場合は、次のように依頼します。

```text
/knowledge-vault BtoB向けP-MAXの運用ルールをまとめて
/knowledge-vault Meta広告のクリエイティブ差し替えルールを探して
```

検索スクリプトを直接実行する場合は、Claude Codeを起動しているシェルでNode.jsが使える必要があります。

## Claudeデスクトップアプリ / Claude.aiで使う場合

ClaudeデスクトップアプリまたはClaude.aiでも、同じSkillフォルダ構成をCustom Skillsとして使えます。

利用する場合は、`knowledge-vault` フォルダをZIP化し、Claudeの `Customize > Skills` からアップロードしてください。Code execution and file creationを有効にし、アップロード後にSkillをオンにします。

```text
knowledge-vault.zip
```

Claudeデスクトップアプリ/Claude.aiでは、Claude Codeのようにローカルの `~/.claude/skills` へ配置する方式ではありません。アップロードしたZIP内の `data/knowledge.jsonl` が参照対象になるため、ローカルDBを更新した場合は、最新状態のフォルダを再度ZIP化してアップロードしてください。

Notion上の最新ナレッジを直接参照したい場合は、Claude側でNotion連携を有効にしたうえで、このSkillを「分類・要約・参照方針」として使う運用が向いています。

## DB

正本として参照するDB:

```text
data/knowledge.jsonl
```

1行1レコードのJSONLです。
このリポジトリに同梱しているDBは公開用サンプルデータです。実運用では `knowledge-capture` で自分のノウハウを追加・更新してください。

## Notion同期

NotionはKnowledge VaultをWebで見るための同期先です。

```text
local knowledge.jsonl -> Notion
```

Notion側のプロパティ定義は以下にあります。

```text
notion/notion-schema.md
```

`Knowledge ID` は数値ではなくテキストプロパティです。同期時の一意キーとして、`pmax-btob-001` のような文字列IDを使います。

Notion同期は `knowledge-capture` が担当します。  
`knowledge-vault` は同期済みの知識を参照するためのSkillであり、同期処理自体は行いません。

## Notion同期設定について

Notion同期の初回セットアップ、永続環境変数の設定、同期実行は `knowledge-capture` が担当します。

詳しくは以下を参照してください。

```text
../knowledge-capture/README.md
```
## 分類

ノウハウは3階層で分類します。

```text
domain > category > topic
```

初期分類:

```text
広告 > Google広告 > P-MAX
広告 > Meta > クリエイティブ
広告 > Meta > キャンペーン設計
広告 > Meta > 広告セット設計
広告 > Meta > CAPI
広告 > Meta > オフラインCV
広告 > Meta > Advantage+
広告 > Meta > リターゲティング
```

BtoB、EC、D2C、リード獲得は分類階層にはしません。  
`audience`、`business_type`、`use_case_tags` などのフィルタとして管理します。

## ローカル検索

以下はWindows PowerShellでの例です。

```powershell
node "$env:USERPROFILE\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs" --domain "広告" --category "Google広告" --topic "P-MAX"

node "$env:USERPROFILE\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs" --domain "広告" --category "Google広告" --topic "P-MAX" --audience btob

node "$env:USERPROFILE\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs" --q "Meta クリエイティブ 差し替え"
```

## 必要環境

- Node.js 18以上
- Codex skillsディレクトリ
  - Windows: `%USERPROFILE%\.codex\skills`
  - WSL/Linux: `${CODEX_HOME:-$HOME/.codex}/skills`

## 動作確認

```powershell
node "$env:USERPROFILE\.codex\skills\knowledge-vault\scripts\query_knowledge.mjs" --domain "広告" --category "Google広告" --topic "P-MAX" --limit 2
```

期待結果:

- P-MAXのノウハウが検索結果に出る
