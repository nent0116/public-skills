---
name: grok-x-search
description: >
  Grok API の x_search を使って X/Twitter の投稿を自然言語で調査するスキル。
  「Xで調べて」「ツイートを検索して」「ポストを集めて」「Xの反応を見て」「特定アカウントの投稿を調べて」
  「この話題のX上の評判をまとめて」など、X上の投稿・反応・論点・トレンドを調査したい依頼で使う。
  X Premium、ブラウザOAuth、ログイン済みX画面の操作は前提にせず、XAI_API_KEY による Grok API 利用を前提にする。
---

# Grok X Search

Grok API の `x_search` ツールで X/Twitter の投稿を調査し、引用元付きで要約・分類・分析するためのスキル。ユーザーは自然言語で依頼する前提で、Codex は必要な検索条件に変換して Grok API を使う。

## 前提

- 認証は環境変数 `XAI_API_KEY` を使う。
- X Premium、SuperGrok、ブラウザ OAuth、ログイン済み Chrome の X 画面操作は使わない。
- X の検索・投稿取得は xAI Responses API の `x_search` を使う。
- 回答では、検索条件、取得日時、引用元 URL、推測と確認済み事実の区別を残す。

## 依頼の受け方

ユーザーが自然言語で X 調査を依頼したら、次を抽出する。

- 調査テーマ: キーワード、製品名、人物名、イベント名、URL、ハッシュタグ
- 対象範囲: 期間、言語、国/地域、特定アカウント、除外アカウント
- 目的: 反応収集、評判分析、論点整理、炎上確認、投稿例収集、時系列整理
- 出力形式: 要約、箇条書き、表、JSON、CSV向けフィールド、引用付きレポート

不足していても、まず合理的な検索条件で進める。次の場合だけ短く確認する。

- 期間が重要なのに指定がない
- 対象アカウントの特定が必要
- 法務・金融・医療など、誤検索の影響が大きい
- 取得件数や出力形式が成果物の品質を左右する

## 検索設計

自然言語の依頼を、Grok に渡す調査プロンプトと `x_search` パラメータに分ける。

### 調査プロンプトの型

```text
X上の投稿を調査してください。

調査テーマ: {theme}
期間: {date_range}
対象言語: {language}
重視する観点: {goals}

出力:
- 主要な論点
- 代表的な投稿の引用元URL
- 肯定/否定/中立などの反応傾向
- 注意すべき偏りや未確認情報
- 検索条件と取得日時
```

### x_search パラメータ

- `from_date`: 検索開始日。ISO8601 形式、例: `2026-06-01`
- `to_date`: 検索終了日。ISO8601 形式、例: `2026-06-06`
- `allowed_x_handles`: 対象アカウントを限定する。最大20件
- `excluded_x_handles`: 除外アカウントを指定する。最大20件
- `enable_image_understanding`: 画像付き投稿の内容理解が必要な場合のみ `true`
- `enable_video_understanding`: 動画付き投稿の内容理解が必要な場合のみ `true`

`allowed_x_handles` と `excluded_x_handles` は同時指定しない。

## 実行例

Python/OpenAI互換 Responses API:

```python
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["XAI_API_KEY"],
    base_url="https://api.x.ai/v1",
)

response = client.responses.create(
    model="grok-4.3",
    input=[
        {
            "role": "user",
            "content": (
                "X上で『OpenAI Codex』について直近1週間の反応を調査し、"
                "主要論点、代表的な投稿URL、肯定/否定/中立の傾向を日本語でまとめて。"
            ),
        }
    ],
    tools=[
        {
            "type": "x_search",
            "from_date": "2026-06-01",
            "to_date": "2026-06-06",
        }
    ],
)

print(response.output_text)
```

HTTP 直接呼び出し:

```python
import os
import requests

def research_x_posts(prompt, from_date=None, to_date=None, allowed_handles=None, excluded_handles=None):
    tool = {"type": "x_search"}
    if from_date:
        tool["from_date"] = from_date
    if to_date:
        tool["to_date"] = to_date
    if allowed_handles:
        tool["allowed_x_handles"] = allowed_handles[:20]
    elif excluded_handles:
        tool["excluded_x_handles"] = excluded_handles[:20]

    response = requests.post(
        "https://api.x.ai/v1/responses",
        headers={
            "Authorization": f"Bearer {os.environ['XAI_API_KEY']}",
            "Content-Type": "application/json",
        },
        json={
            "model": "grok-4.3",
            "input": [{"role": "user", "content": prompt}],
            "tools": [tool],
        },
        timeout=90,
    )
    response.raise_for_status()
    return response.json()
```

## 出力の標準形

調査結果は、用途に応じて次の形に整える。

### 要約レポート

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
- {要旨} - {URL}

反応傾向:
- 肯定:
- 否定:
- 中立/情報共有:

注意点:
- x_search の結果は検索・要約された結果であり、X API の全件生データではない。
```

### 構造化データ

投稿例を収集する依頼では、可能な範囲で次のフィールドに整える。

```json
{
  "query": "...",
  "retrieved_at": "2026-06-06T00:00:00Z",
  "posts": [
    {
      "url": "https://x.com/user/status/...",
      "author_handle": "user",
      "created_at": "2026-06-06T00:00:00Z",
      "summary": "...",
      "stance": "positive|negative|neutral|unclear",
      "topic": "..."
    }
  ]
}
```

## コスト管理

- `x_search` はツール呼び出し単位で課金され、さらにモデルの入出力トークン課金が乗る。
- 複雑な依頼では Grok が複数回ツールを呼ぶ可能性がある。
- 大量調査では、テーマを分割しすぎず、1回のプロンプトで必要な観点を明確にする。
- 画像・動画理解は追加トークンが増えるため、必要な場合だけ有効にする。
- 定期実行や大量取得では、検索条件、呼び出し回数、概算コストをログに残す。

## エラー対応

- `XAI_API_KEY` がない: 環境変数の設定を案内し、実行は止める。
- 401/403: API キー、組織、モデル利用権限、課金状態を確認する。
- 429: レート制限。時間を置くか、検索範囲を狭める。
- 400: `allowed_x_handles` と `excluded_x_handles` の同時指定、日付形式、ツール名を確認する。
- タイムアウト: 期間や調査観点を絞り、再実行する。

## 注意点

- X の投稿は削除、非公開化、表示制限により再現できない場合がある。
- Grok の `x_search` は X API の完全な代替ではない。全件取得、監査、厳密な統計には向かない場合がある。
- 引用元 URL がない主張は、未確認情報として扱う。
- 高リスクな結論は、X以外の一次情報や公式発表で検証する。
