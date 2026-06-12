#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { createRequire } from "node:module";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const argv = process.argv.slice(2);
let input;
let outDirArg;
try {
  ({ input, outDirArg } = parseCliArgs(argv));
} catch (error) {
  console.error(error.message);
  process.exit(2);
}

if (!input) {
  console.error('Usage: node extract-facebook-ad.mjs "https://www.facebook.com/ads/library/?id=AD_ID" --out ./out');
  process.exit(2);
}

let url;
try {
  url = normalizeAdInput(input);
} catch (error) {
  console.error(error.message);
  process.exit(2);
}

let puppeteer;
try {
  puppeteer = await import("puppeteer-core");
} catch {
  try {
    const requireFromCwd = createRequire(path.join(process.cwd(), "package.json"));
    puppeteer = requireFromCwd("puppeteer-core");
  } catch {
    console.error("Missing dependency: puppeteer-core");
    console.error("Install in the current workspace with: npm.cmd install puppeteer-core");
    process.exit(3);
  }
}

const outDir = path.resolve(outDirArg);
await fs.mkdir(outDir, { recursive: true });

const adId = new URL(url).searchParams.get("id") || "unknown";
const safeAdId = safePathSegment(adId);
const chromeCandidates = [
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/opt/google/chrome/chrome",
  "/opt/microsoft/msedge/msedge",
  "/snap/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
];

const chromeCommands = [
  "google-chrome",
  "google-chrome-stable",
  "chromium",
  "chromium-browser",
  "microsoft-edge",
  "microsoft-edge-stable",
  "chrome",
  "chrome.exe",
  "msedge",
  "msedge.exe",
];

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function findOnPath(command) {
  const lookupCommand = process.platform === "win32" ? "where" : "which";
  try {
    const { stdout } = await execFileAsync(lookupCommand, [command]);
    return stdout.split(/\r?\n/).find(Boolean) || null;
  } catch {
    return null;
  }
}

const executablePath = process.env.CHROME_PATH || await (async () => {
  for (const candidate of chromeCandidates) {
    if (await exists(candidate)) return candidate;
  }
  for (const command of chromeCommands) {
    const executable = await findOnPath(command);
    if (executable) return executable;
  }
  return null;
})();

if (!executablePath) {
  console.error("Chrome/Edge executable not found. Set CHROME_PATH to a Chromium-based browser executable.");
  process.exit(4);
}

const browser = await puppeteer.default.launch({
  executablePath,
  headless: "new",
  args: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-blink-features=AutomationControlled",
  ],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1365, height: 900, deviceScaleFactor: 1 });
  await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36");

  const mediaResponses = [];
  page.on("response", (res) => {
    const responseUrl = res.url();
    if (/video|scontent|fbcdn|ads\/library|graphql|api/.test(responseUrl)) {
      mediaResponses.push({
        url: responseUrl,
        status: res.status(),
        type: res.request().resourceType(),
      });
    }
  });

  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((resolve) => setTimeout(resolve, 15000));

  const bodyText = await page.evaluate(() => document.body.innerText).catch(() => "");
  const title = await page.title().catch(() => "");
  const finalUrl = page.url();
  const pageScreenshot = path.join(outDir, "facebook_ad_page.png");
  await page.screenshot({ path: pageScreenshot, fullPage: true }).catch(() => {});

  const videos = await page.evaluate(() => Array.from(document.querySelectorAll("video")).map((v, index) => ({
    index,
    src: v.src,
    currentSrc: v.currentSrc,
    poster: v.poster,
    duration: v.duration,
    videoWidth: v.videoWidth,
    videoHeight: v.videoHeight,
  }))).catch(() => []);

  const textIndex = bodyText.indexOf(`ライブラリID: ${adId}`);
  const adTextSnippet = textIndex >= 0
    ? bodyText.slice(Math.max(0, textIndex - 500), textIndex + 1800)
    : bodyText.slice(0, 3000);

  const targetVideo = videos.find((v) => v.currentSrc || v.src) || null;
  let videoPath = null;
  let videoDownloadError = null;
  let directFrames = [];

  if (targetVideo) {
    const videoUrl = targetVideo.currentSrc || targetVideo.src;
    try {
      const videoBuffer = await downloadVideoBuffer(page, videoUrl);
      videoPath = path.join(outDir, `ad_${safeAdId}.mp4`);
      await fs.writeFile(videoPath, videoBuffer);
    } catch (error) {
      videoDownloadError = error.message;
      console.error(`Warning: video download failed; continuing with frame extraction only. ${error.message}`);
    }

    const frameDir = path.join(outDir, `frames_direct_${safeAdId}`);
    await fs.mkdir(frameDir, { recursive: true });

    if (isBlobUrl(videoUrl)) {
      const videoHandles = await page.$$("video");
      const videoHandle = videoHandles[targetVideo.index];
      if (!videoHandle) throw new Error(`Target video element not found for index ${targetVideo.index}.`);
      directFrames = await captureFramesFromVideoHandle(page, videoHandle, frameDir);
    } else {
      const framePage = await browser.newPage();
      try {
        await framePage.setViewport({ width: 400, height: 700, deviceScaleFactor: 1 });
        await framePage.setContent(
          `<html><body style="margin:0;background:#fff"><video id="v" src="${escapeHtml(videoUrl)}" crossorigin="anonymous" muted playsinline style="width:360px;height:640px;display:block"></video></body></html>`,
          { waitUntil: "domcontentloaded" },
        );
        const videoHandle = await framePage.$("#v");
        directFrames = await captureFramesFromVideoHandle(framePage, videoHandle, frameDir);
      } finally {
        await framePage.close();
      }
    }
  }

  const output = {
    requestedUrl: url,
    finalUrl,
    checkedAt: new Date().toISOString(),
    adId,
    safeAdId,
    title,
    adTextSnippet,
    bodyTextLength: bodyText.length,
    pageScreenshot,
    targetVideo,
    videos,
    videoPath,
    videoDownloadError,
    directFrames,
    recentMediaResponses: mediaResponses.slice(-120),
  };

  const jsonPath = path.join(outDir, "analysis-input.json");
  await fs.writeFile(jsonPath, JSON.stringify(output, null, 2), "utf8");
  console.log(JSON.stringify({ ok: true, outDir, jsonPath, videoPath, frameCount: directFrames.length }, null, 2));
} finally {
  await browser.close();
}

function normalizeAdInput(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) throw new Error('Usage: node extract-facebook-ad.mjs "https://www.facebook.com/ads/library/?id=AD_ID" --out ./out');
  try {
    return new URL(trimmed).toString();
  } catch {
    if (/^[A-Za-z0-9_-]+$/.test(trimmed)) {
      return `https://www.facebook.com/ads/library/?id=${encodeURIComponent(trimmed)}`;
    }
    throw new Error(`Invalid Ads Library URL or ad ID: ${trimmed}`);
  }
}

function parseCliArgs(args) {
  let parsedInput = null;
  let parsedOutDir = "facebook-ad-analysis";

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--out") {
      const next = args[i + 1];
      if (!next || next.startsWith("--")) throw new Error("--out requires an output directory.");
      parsedOutDir = next;
      i += 1;
      continue;
    }
    if (arg.startsWith("--out=")) {
      const value = arg.slice("--out=".length);
      if (!value) throw new Error("--out requires an output directory.");
      parsedOutDir = value;
      continue;
    }
    if (arg.startsWith("--")) continue;
    if (parsedInput) throw new Error(`Unexpected extra argument: ${arg}`);
    parsedInput = arg;
  }

  return { input: parsedInput, outDirArg: parsedOutDir };
}

function safePathSegment(value) {
  const safe = String(value ?? "")
    .replace(/[^A-Za-z0-9_-]+/g, "_")
    .slice(0, 120);
  return safe || "unknown";
}

function isBlobUrl(value) {
  return String(value ?? "").startsWith("blob:");
}

async function downloadVideoBuffer(page, videoUrl) {
  if (!isBlobUrl(videoUrl)) {
    try {
      const response = await fetch(videoUrl);
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      console.error(`Warning: browser-external video fetch failed (${error.message}); retrying in page context.`);
    }
  }
  const base64 = await page.evaluate(async (src) => {
    const response = await fetch(src);
    if (!response.ok) throw new Error(`Video download failed: ${response.status} ${response.statusText}`);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result).split(",")[1] ?? "");
      reader.onerror = () => reject(new Error("Video blob read failed."));
      reader.readAsDataURL(blob);
    });
  }, videoUrl);
  if (!base64) throw new Error("Video download failed: empty video payload.");
  return Buffer.from(base64, "base64");
}

async function captureFramesFromVideoHandle(framePage, videoHandle, frameDir) {
  if (!videoHandle) return [];
  await framePage.evaluate((v) => new Promise((resolve) => {
    const timer = setTimeout(resolve, 5000);
    const done = () => {
      clearTimeout(timer);
      resolve();
    };
    v.scrollIntoView({ block: "center", inline: "center" });
    if (v.readyState >= 1) done();
    else v.onloadedmetadata = done;
  }), videoHandle);
  const duration = await framePage.evaluate((v) => v.duration, videoHandle);
  const times = sampleTimes(duration);
  const frames = [];
  for (let i = 0; i < times.length; i += 1) {
    const t = times[i];
    await framePage.evaluate((v, seekTime) => new Promise((resolve) => {
      const timer = setTimeout(resolve, 3000);
      const done = () => {
        clearTimeout(timer);
        v.removeEventListener("seeked", done);
        setTimeout(resolve, 250);
      };
      if (Math.abs(v.currentTime - seekTime) < 0.05) {
        done();
        return;
      }
      v.addEventListener("seeked", done);
      v.currentTime = seekTime;
    }), videoHandle, t);
    const framePath = path.join(frameDir, `frame_${String(i).padStart(2, "0")}_${String(t).replace(".", "p")}s.png`);
    await videoHandle.screenshot({ path: framePath });
    frames.push(framePath);
  }
  return frames;
}

function sampleTimes(duration) {
  if (!Number.isFinite(duration) || duration <= 0) {
    return [0, 1.5, 3, 4.5, 6, 7.5, 9, 10.5, 12, 13.5];
  }
  const candidates = [0, 1.5, 3, 4.5, 6, 7.5, 9, 10.5, 12, Math.max(0, duration - 0.8)];
  return [...new Set(candidates.map((t) => Math.round(Math.min(t, duration - 0.2) * 10) / 10))]
    .filter((t) => t >= 0 && t < duration);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
