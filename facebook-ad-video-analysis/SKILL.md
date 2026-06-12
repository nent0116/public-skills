---
name: facebook-ad-video-analysis
description: Analyze Facebook/Meta Ads Library video ads from a URL or ad library ID. Use when the user provides a facebook.com/ads/library URL and asks to analyze the ad, video creative, script, narration, captions, CTA, offer, funnel, or competitive ad structure. Supports extracting the ad page metadata, video file, representative frames, visible ad copy, and narration transcript before producing a detailed Japanese advertising analysis.
---

# Facebook Ad Video Analysis

Use this skill to turn a Meta Ads Library URL into a complete ad analysis. Work from source evidence: Ads Library page text, video frames, video metadata, and audio transcription. Do not invent details that are not visible or audible.

## Quick Workflow

1. Create a working folder for the URL.
2. Run `scripts/extract-facebook-ad.mjs` to open the Ads Library page in Chrome, extract the target video, save frames, and write JSON metadata.
3. Inspect key frames with `view_image`.
4. Transcribe narration from the saved MP4. Prefer the `renoise:gemini-gen` skill or another available video transcription tool.
5. Answer in Japanese with source limits and confidence notes.

## Extraction Script

From any workspace, run:

```powershell
node C:\Users\shuta\.codex\skills\facebook-ad-video-analysis\scripts\extract-facebook-ad.mjs "https://www.facebook.com/ads/library/?id=AD_ID" --out ".\facebook-ad-analysis"
```

If `puppeteer-core` is missing, install it in the current workspace:

```powershell
npm.cmd install puppeteer-core
```

The script writes:

- `ad_<id>.mp4` - extracted target video
- `analysis-input.json` - page text snippet, ad copy, video metadata, video URL, screenshot paths
- `frames_direct_<id>/frame_*.png` - direct video frames without Ads Library UI overlay
- `facebook_ad_page.png` - full page screenshot

Assumptions:

- The Ads Library URL usually places the requested ad first when `id=` is present.
- If multiple videos appear and the target is unclear, inspect `analysis-input.json` and the page screenshot before analyzing.
- Facebook may return a challenge or omit details. If extraction fails, try the Browser/Chrome plugin with the user's logged-in browser state or report the limitation.

## Narration Transcription

If the Renoise Gemini skill is available, use it after extraction:

```powershell
node C:\Users\shuta\.codex\plugins\cache\renoise-plugins-official\renoise\0.2.1\skills\gemini-gen\scripts\gemini.mjs --file ".\facebook-ad-analysis\ad_AD_ID.mp4" --mode video-script --max-tokens 4096 "この動画広告の日本語ナレーション/話者の発話を、画面テロップではなく音声として聞こえる台詞を中心に、可能な限り正確にタイムスタンプ付きで書き起こしてください。聞き取り不能な箇所は[不明瞭]と明記。最後に、画面テロップとの違いがあれば補足してください。"
```

Separate:

- **Audio narration/dialogue**: what is spoken.
- **On-screen text/OCR**: what is visible but not spoken.
- **Ad Library primary text**: copy outside the video creative.

## Analysis Checklist

Cover the following when evidence is available:

- Basic facts: checked date, ad ID, advertiser, status, start date, duration, aspect ratio, destination/CTA.
- Ad Library text: primary text, headline, description, CTA, landing URL domain.
- Video structure: second-by-second storyboard, scene changes, product/UI shots, text overlays.
- Narration transcript: timestamped spoken lines, plus differences from visible captions.
- Creative strategy: hook, pain point, promise, proof/demo, CTA, target audience, funnel stage.
- Visual style: format, camera language, actor/use case, brand elements, color, pacing.
- Conversion assessment: what works, likely friction, missing proof, improvement ideas.
- Confidence notes: state what was directly extracted, inferred, or unavailable.

## Recommended Japanese Output Shape

Use concise sections:

```markdown
確認日: YYYY年M月D日
対象: Meta広告ライブラリ ID `...`
広告主: `...`
動画: 縦型/横型 `WxH`、約 `N秒`
出典: URL

**広告文**
...

**ナレーション書き起こし**
| 時間 | 発話 |
|---:|---|

**動画の流れ**
| 秒数 | 内容 |
|---:|---|

**訴求の核**
...

**クリエイティブ評価**
...
```

Keep the final response focused. If the user asks only for narration, provide only the transcript and a short note on differences from captions.
