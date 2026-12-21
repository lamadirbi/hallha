const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const root = path.resolve(__dirname, '..');
const sourceUrl = pathToFileURL(path.join(root, 'brand/source/brand.html')).href;
const outDir = path.join(root, 'brand/exports');
fs.mkdirSync(outDir, { recursive: true });

const jobs = [
  { name: 'profile-1080.png', query: 'page=profile', width: 1080, height: 1080 },
  { name: 'cover-1640x856.png', query: 'page=cover', width: 1640, height: 856 },
  { name: 'post-launch-1080x1350.png', query: 'page=post', width: 1080, height: 1350 },
  ...['services', 'works', 'quiz', 'handwritten', 'price', 'steps', 'request', 'faq'].map((h) => ({
    name: `highlight-${h}-1080x1920.png`, query: `page=highlight&h=${h}`, width: 1080, height: 1920,
  })),
];

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  for (const job of jobs) {
    const ctx = await browser.newContext({ viewport: { width: job.width, height: job.height }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(`${sourceUrl}?${job.query}`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
    await page.screenshot({ path: path.join(outDir, job.name), fullPage: false });
    console.log('rendered', job.name);
    await ctx.close();
  }
  await browser.close();
})();
