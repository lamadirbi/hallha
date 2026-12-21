const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const root = path.resolve(__dirname, '..');
const sourceUrl = pathToFileURL(path.join(root, 'brand/source/brand.html')).href;
const storiesUrl = pathToFileURL(path.join(root, 'brand/source/stories.html')).href;
const outDir = path.join(root, 'brand/exports');
fs.mkdirSync(outDir, { recursive: true });

const HIGHLIGHTS = ['services', 'works', 'quiz', 'handwritten', 'price', 'steps', 'request', 'faq'];

const jobs = [
  { name: 'profile-1080.png', query: 'page=profile', width: 1080, height: 1080 },
  { name: 'cover-1640x856.png', query: 'page=cover', width: 1640, height: 856 },
  { name: 'post-launch-1080x1350.png', query: 'page=post', width: 1080, height: 1350 },
  ...HIGHLIGHTS.map((h) => ({
    name: `highlight-${h}-1080x1920.png`, query: `page=highlight&h=${h}`, width: 1080, height: 1920,
  })),
];

const waitReady = (page) => page.waitForFunction(() => document.documentElement.dataset.ready === '1');

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  for (const job of jobs) {
    const ctx = await browser.newContext({ viewport: { width: job.width, height: job.height }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(`${sourceUrl}?${job.query}`, { waitUntil: 'load' });
    await waitReady(page);
    await page.screenshot({ path: path.join(outDir, job.name), fullPage: false });
    console.log('rendered', job.name);
    await ctx.close();
  }
  for (const key of HIGHLIGHTS) {
    const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(`${storiesUrl}?h=${key}&i=1`, { waitUntil: 'load' });
    await waitReady(page);
    const count = await page.evaluate(() => window.__storyCount || 0);
    for (let i = 1; i <= count; i++) {
      if (i > 1) {
        await page.goto(`${storiesUrl}?h=${key}&i=${i}`, { waitUntil: 'load' });
        await waitReady(page);
      }
      const name = `highlight-${key}-story-${i}-1080x1920.png`;
      await page.screenshot({ path: path.join(outDir, name), fullPage: false });
      console.log('rendered', name);
    }
    await ctx.close();
  }
  await browser.close();
})();
