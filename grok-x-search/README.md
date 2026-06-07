# grok-x-search

Grok API の `x_search` を使って、X/Twitter 上の投稿・反応・論点・評判を自然言語で調査するための Codex Skill です。

X Premium、X Developer API、ブラウザログイン、Cookie、OAuth は前提にしません。必要なのは xAI Console で発行した `XAI_API_KEY` です。

## できること

- X上の投稿や反応を自然言語で調査する
- 特定テーマ、製品名、人物名、イベント名、ハッシュタグについて評判をまとめる
- 特定アカウントの投稿や発言傾向を調べる
- 代表的な投稿URL付きで、主要論点・肯定/否定/中立の傾向を整理する
- 期間、対象アカウント、除外アカウント、画像/動画理解の有無を調整する

## 使い方

Codex で次のように依頼します。

```text
$grok-x-search を使って、直近1週間の「OpenAI Codex」に関するX上の反応をまとめて
```

## Claude Codeで使う場合

`grok-x-search` フォルダごと、Claude Codeのskillsフォルダへコピーしてください。

```text
~/.claude/skills/grok-x-search
```

コピー後、Claude Codeを再起動するとSkillが検出されます。

Claude Codeでは `description` に基づいて自動的に読み込まれます。明示して使う場合は、次のように依頼します。

```text
/grok-x-search 直近1週間の「OpenAI Codex」に関するX上の反応をまとめて
```

環境変数 `XAI_API_KEY` は、Claude Codeを起動するシェルから見えるように設定してください。

## Claudeデスクトップアプリ / Claude.aiで使う場合

ClaudeデスクトップアプリまたはClaude.aiでも、同じSkillフォルダ構成をCustom Skillsとして使えます。

利用する場合は、`grok-x-search` フォルダをZIP化し、Claudeの `Customize > Skills` からアップロードしてください。Code execution and file creationを有効にし、アップロード後にSkillをオンにします。

```text
grok-x-search.zip
```

Claudeデスクトップアプリ/Claude.aiでは、Claude Codeのようにローカルの `~/.claude/skills` へ配置する方式ではありません。また、ローカルOSの環境変数 `XAI_API_KEY` がそのまま見えるとは限りません。APIキーをZIPやREADMEに含めず、Claude側で利用できる安全なsecret設定がない場合は、API実行を伴う調査はCodexまたはClaude Codeで使うのが安全です。

```text
Xで「新製品A」の評判を調べて。肯定・否定・中立に分けて、代表的な投稿URLも付けて
```

```text
from:openai 相当で、OpenAI公式の直近投稿からCodex関連のものを調査して
```

## 初回セットアップ

### 1. Skill を Codex に配置する

このフォルダを Codex の skills ディレクトリにコピーします。

Windows の例:

```powershell
Copy-Item -Recurse .\grok-x-search "$env:USERPROFILE\.codex\skills\grok-x-search"
```

WSL の例:

```bash
mkdir -p ~/.codex/skills
cp -R ./grok-x-search ~/.codex/skills/grok-x-search
```

コピー後、Codex を再起動すると Skill が検出されます。

### 2. xAI API キーを取得する

xAI Console で API キーを発行します。

```text
https://console.x.ai/
```

発行したキーは `XAI_API_KEY` として環境変数に保存します。キーを README、Git、チャットログ、ソースコードに貼らないでください。

### 3. XAI_API_KEY を永続化する

PowerShell で、キーを画面に表示せず入力して保存する例です。

```powershell
$key = Read-Host "Enter XAI_API_KEY" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($key)
try {
  $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  [Environment]::SetEnvironmentVariable("XAI_API_KEY", $plain, "User")
  $env:XAI_API_KEY = $plain
  Write-Host "XAI_API_KEY saved for current Windows user."
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}
```

確認:

```powershell
[bool][Environment]::GetEnvironmentVariable("XAI_API_KEY", "User")
```

`True` と出れば保存できています。既存の Codex セッションには反映されない場合があるため、Codex を再起動してください。

WSL/Linux の例:

```bash
read -rsp "XAI_API_KEY: " XAI_API_KEY
printf '\n'
printf 'export XAI_API_KEY=%q\n' "$XAI_API_KEY" >> ~/.bashrc
source ~/.bashrc
```

共有環境では、シェル履歴やログにキーが残る方法を避けてください。

## 出力例

標準では、次のような観点でまとめることを想定しています。

```text
調査条件:
- クエリ:
- 期間:
- 取得日時:

結論:

主要論点:
1.
2.
3.

代表的な投稿:
- 要旨 - URL

反応傾向:
- 肯定:
- 否定:
- 中立/情報共有:

注意点:
- x_search の結果は検索・要約された結果であり、X API の全件生データではありません。
```

## 注意点

- `grok-x-search` は xAI API の `x_search` を使う設計です。X Developer API の Bearer Token では動きません。
- `x_search` は自然言語調査に向いていますが、X API の完全な全件取得や厳密な統計の代替ではありません。
- API 利用には xAI 側の従量課金が発生します。
- 投稿は削除、非公開化、表示制限により再現できない場合があります。
- 高リスクな判断では、X以外の一次情報や公式発表でも確認してください。
