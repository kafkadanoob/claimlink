import { chromium } from "playwright";
import { mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "..", "..", "screenshots");
mkdirSync(outDir, { recursive: true });

const BASE = process.env.BASE_URL || "http://127.0.0.1:3001";

const viewports = [
  { name: "320", width: 320, height: 720 },
  { name: "375", width: 375, height: 812 },
  { name: "390", width: 390, height: 844 },
  { name: "414", width: 414, height: 896 },
  { name: "768", width: 768, height: 1024 },
  { name: "1024", width: 1024, height: 768 },
  { name: "1280", width: 1280, height: 800 },
  { name: "1440", width: 1440, height: 900 },
];

const routes = ["/", "/me", "/c/1"];

function overflowCheck(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const overflow = doc.scrollWidth > doc.clientWidth + 1;
    const selectors = [
      "header",
      ".hero-display",
      ".claim-slip",
      ".btn-primary",
      ".receipt-shell",
      ".amount-display",
      ".share-panel",
      ".paid-stamp",
      ".banner",
      ".site-header-inner",
    ];
    const outside = [];
    for (const sel of selectors) {
      for (const el of document.querySelectorAll(sel)) {
        const r = el.getBoundingClientRect();
        if (r.right > window.innerWidth + 1 || r.left < -1) {
          outside.push({
            sel,
            left: r.left,
            right: r.right,
            vw: window.innerWidth,
          });
        }
      }
    }
    return {
      overflow,
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      outside,
    };
  });
}

const browser = await chromium.launch({ headless: true });
const results = [];
const consoleErrors = [];

for (const vp of viewports) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push({ vp: vp.name, text: msg.text() });
    }
  });
  page.on("pageerror", (err) => {
    consoleErrors.push({ vp: vp.name, text: err.message });
  });

  for (const route of routes) {
    const url = `${BASE}${route}`;
    const resp = await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(400);
    const shot = join(outDir, `${route === "/" ? "home" : route.replace(/\//g, "_")}_${vp.name}.png`);
    await page.screenshot({ path: shot, fullPage: true });
    const check = await overflowCheck(page);
    results.push({
      route,
      viewport: vp.name,
      status: resp?.status(),
      shot,
      ...check,
    });
  }
  await context.close();
}

await browser.close();

const bad = results.filter((r) => r.overflow || r.outside.length);
console.log(JSON.stringify({ results, bad, consoleErrors }, null, 2));
if (bad.length) process.exitCode = 2;
