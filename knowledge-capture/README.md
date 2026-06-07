# knowledge-capture

ノウハウの追加、検証、Notion同期を行う書き込み用Skillです。Notion同期を前提にしたKnowledge Vaultの追加・更新側です。

## 役割

`knowledge-capture` は、新しいノウハウを正規化して `knowledge-vault` のDBへ追加し、Notionへ同期します。

ローカルDBが正本で、NotionはWeb参照用の同期ビューです。追加・更新後は、DB検証とNotion同期まで行うのが標準フローです。

書き込み先:

```text
../knowledge-vault/data/knowledge.jsonl
```

このリポジトリに同梱している初期DBは公開用サンプルデータです。実運用のノウハウはこのDBへ追加して使います。

参照だけしたい場合は `knowledge-vault` を使ってください。

## インストール

`knowledge-capture` フォルダごと、利用するエージェントのskillsフォルダへコピーしてください。

Codexの場合:

```text
~/.codex/skills/knowledge-capture
```

Claude Codeの場合:

```text
~/.claude/skills/knowledge-capture
```

コピー後、利用中のCodex / Claude Codeを再起動するとSkillが検出されます。

## 使い方

例:

```text
$knowledge-capture を使って、このMeta広告ノウハウをDBに追加して
$knowledge-capture を使って、knowledge DBを検証して
$knowledge-capture を使って、knowledge DBをNotionに同期して
```

## Claude Codeで使う場合

Claude Codeでは `description` に基づいて自動的に読み込まれます。明示して使う場合は、次のように依頼します。

```text
/knowledge-capture このMeta広告ノウハウをDBに追加してNotionへ同期して
/knowledge-capture knowledge DBを検証して
```

Notion同期を使う場合は、Claude Codeを起動するシェルから `NOTION_TOKEN` と `NOTION_DATABASE_ID` が見えるように設定してください。

## Claudeデスクトップアプリ / Claude.aiで使う場合

ClaudeデスクトップアプリまたはClaude.aiでも、同じSkillフォルダ構成をCustom Skillsとして使えます。

利用する場合は、`knowledge-capture` フォルダをZIP化し、Claudeの `Customize > Skills` からアップロードしてください。Code execution and file creationを有効にし、アップロード後にSkillをオンにします。

```text
knowledge-capture.zip
```

Claudeデスクトップアプリ/Claude.aiでは、Claude Codeのようにローカルの `~/.claude/skills` へ配置する方式ではありません。また、ローカルOSの環境変数 `NOTION_TOKEN` と `NOTION_DATABASE_ID` がそのまま見えるとは限りません。NotionトークンをZIP、README、チャットログに含めないでください。

Notion API同期まで自動実行したい場合は、CodexまたはClaude CodeでこのSkillを使う運用を推奨します。Claudeデスクトップアプリ/Claude.aiでは、ノウハウの構造化、分類、同期前レビュー、Notion連携が有効な環境での登録支援に使うのが安全です。

## レコード追加

追加したいノウハウをJSONファイルで作成し、以下を実行します。

```powershell
node "$env:USERPROFILE\.codex\skills\knowledge-capture\scripts\add_knowledge.mjs" --file C:\path\to\record.json
```

書き込み前にdry-runで確認する場合:

```powershell
node "$env:USERPROFILE\.codex\skills\knowledge-capture\scripts\add_knowledge.mjs" --dry-run --file C:\path\to\record.json
```

## DB検証

```powershell
node "$env:USERPROFILE\.codex\skills\knowledge-capture\scripts\validate_knowledge.mjs"
```

期待結果:

```text
OK: ...
```

## 初回NotionセットアップとNotion API同期

NotionでWeb参照できるようにするには、初回のみ以下の準備が必要です。

1. Notion Integrationを作成する
2. NotionにKnowledge Vault用のデータベースを作成する
3. データベースをIntegrationに共有する
4. `NOTION_TOKEN` と `NOTION_DATABASE_ID` を永続的な環境変数として設定する
5. Codexまたはターミナルを再起動する
6. `knowledge-capture` でdry-run後に同期する

参考:

- Notion Integration作成: <https://developers.notion.com/docs/create-a-notion-integration>
- Notion databaseの扱い: <https://developers.notion.com/guides/data-apis/working-with-databases>
- PowerShellの永続環境変数: <https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_environment_variables>

### 1. Notion Integrationを作成する

Notionの開発者ページで内部Integrationを作成します。

```text
https://www.notion.so/my-integrations
```

作成後、Internal Integration Secretをコピーします。これが `NOTION_TOKEN` です。

注意:

- tokenは秘密情報です。
- README、Git、公開リポジトリ、チャットログに貼らないでください。
- ローカル環境変数として保存してください。

### 2. Knowledge Vault用のNotion DBを作成する

Notionで `Knowledge Vault` というデータベースを作成します。

必要なプロパティは以下に定義されています。

```text
../knowledge-vault/notion/notion-schema.md
```

最低限、以下のプロパティ名は完全一致させてください。

```text
Knowledge ID
Domain
Category
Topic
Audience
Business Type
Use Cases
Confidence
Source Type
Source URL
Source Date
Summary
Recommended Action
Caveats
Updated At
```

タイトルプロパティは `Name`、`名前` などNotion側の既定名のままで構いません。同期スクリプトがtitle型のプロパティを自動検出します。

`Knowledge ID` は同期時の一意キーです。  
`Knowledge ID` は数値ではなくテキストプロパティにしてください。IDは `pmax-btob-001` や `meta-creative-001` のような安定した文字列として管理します。

このプロパティ名やプロパティ型が違うと、同期時に重複ページが作られたり、更新対象を見つけられなくなります。

### 3. Notion DBをIntegrationに共有する

作成したNotion DBの右上メニューからIntegrationを接続します。

一般的な手順:

1. Notionで `Knowledge Vault` DBを開く
2. 右上の `...` メニューを開く
3. `Add connections` または接続追加メニューを選ぶ
4. 作成したIntegrationを選択する

同期時に「database not found」や「object_not_found」が出る場合、ほとんどはDBがIntegrationに共有されていません。

### 4. Notion Database IDを取得する

Notion DBのURLからdatabase IDを取得します。

例:

```text
https://www.notion.so/workspace/xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx?v=yyyy...
```

この `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` の部分が `NOTION_DATABASE_ID` です。

ハイフン付きUUID形式でも、ハイフンなしでも扱える場合があります。まずはNotion URLから取得したIDをそのまま使ってください。

### 5. 環境変数を永続的に設定する

Codexが実行されるOS側に設定してください。  
Windows版Codexで使う場合はWindows側、WSL内でCodexを動かす場合はWSL側に設定します。

#### Windows PowerShell

ユーザー環境変数として永続保存します。

```powershell
[Environment]::SetEnvironmentVariable("NOTION_TOKEN", "ntn_xxx", "User")
[Environment]::SetEnvironmentVariable("NOTION_DATABASE_ID", "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx", "User")
```

現在のPowerShellセッションでもすぐ使いたい場合は、同じ値を現在のプロセスにも入れます。

```powershell
$env:NOTION_TOKEN = "secret_xxx"
$env:NOTION_DATABASE_ID = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

設定後、Codexとターミナルを再起動してください。  
永続環境変数は、新しく起動したプロセスから有効になります。

確認:

```powershell
[Environment]::GetEnvironmentVariable("NOTION_TOKEN", "User")
[Environment]::GetEnvironmentVariable("NOTION_DATABASE_ID", "User")
```

値を削除する場合:

```powershell
[Environment]::SetEnvironmentVariable("NOTION_TOKEN", $null, "User")
[Environment]::SetEnvironmentVariable("NOTION_DATABASE_ID", $null, "User")
```

#### WSL / Linux

利用しているシェルの設定ファイルに追記します。

Bashの場合:

```bash
cat >> ~/.bashrc <<'EOF'
export NOTION_TOKEN="secret_xxx"
export NOTION_DATABASE_ID="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
EOF
```

反映:

```bash
source ~/.bashrc
```

Zshの場合:

```bash
cat >> ~/.zshrc <<'EOF'
export NOTION_TOKEN="secret_xxx"
export NOTION_DATABASE_ID="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
EOF
source ~/.zshrc
```

確認:

```bash
echo "$NOTION_DATABASE_ID"
test -n "$NOTION_TOKEN" && echo "NOTION_TOKEN is set"
```

### 6. dry-runしてから同期する

Notion設定と環境変数が終わったら、まずdry-runします。

```powershell
node "$env:USERPROFILE\.codex\skills\knowledge-capture\scripts\sync_notion.mjs" --dry-run
```

問題なければ同期します。

```powershell
node "$env:USERPROFILE\.codex\skills\knowledge-capture\scripts\sync_notion.mjs"
```

期待結果:

```text
Synced: create=..., update=..., total=...
```

初回同期後は、Notion上でKnowledge VaultをWeb参照できます。以後、新しいノウハウを追加したときも、`knowledge-capture` がDB更新後にNotion同期を行います。

## 必要環境

- Node.js 18以上
- Codex skillsディレクトリ
  - Windows: `%USERPROFILE%\.codex\skills`
  - WSL/Linux: `${CODEX_HOME:-$HOME/.codex}/skills`
- Notion同期を使う場合:
  - Notion Integration token
  - Notion database ID

## 動作確認

```powershell
node "$env:USERPROFILE\.codex\skills\knowledge-capture\scripts\validate_knowledge.mjs"

node "$env:USERPROFILE\.codex\skills\knowledge-capture\scripts\sync_notion.mjs" --dry-run
```

期待結果:

- DB検証が `OK` を返す
- Notion dry-runで作成/更新予定件数が表示される
