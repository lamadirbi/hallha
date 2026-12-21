const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const root = path.resolve(__dirname, '..');
const site = path.join(root, 'site');
const works = path.join(site, 'assets/img/works');
fs.mkdirSync(works, { recursive: true });

const url = (rel) => pathToFileURL(path.join(site, rel)).href;

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });

  // 1) TaskFlow web app cover + mobile preview
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(url('samples/taskflow/index.html'), { waitUntil: 'load' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('.task');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(works, 'taskflow.png') });
    console.log('rendered taskflow.png');
    await ctx.close();

    const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce' });
    const mpage = await mctx.newPage();
    await mpage.goto(url('samples/taskflow/index.html'), { waitUntil: 'load' });
    await mpage.evaluate(() => localStorage.clear());
    await mpage.reload({ waitUntil: 'load' });
    await mpage.waitForSelector('.task');
    await mpage.screenshot({ path: path.join(works, 'taskflow-mobile.png') });
    console.log('rendered taskflow-mobile.png');
    await mctx.close();
  }

  // 2) Java cover
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(path.join(root, 'samples-src/java-library/cover.html')).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(works, 'java-library.png') });
    console.log('rendered java-library.png');
    await ctx.close();
  }

  // 3) Quizzes: PDF + cover screenshot
  const quizzes = [
    { html: 'samples/quizzes/python-quiz.html', pdf: 'samples/quizzes/python-quiz.pdf', img: 'quiz-python.png' },
    { html: 'samples/quizzes/sql-quiz.html', pdf: 'samples/quizzes/sql-quiz.pdf', img: 'quiz-sql.png' },
    { html: 'samples/quizzes/java-oop-quiz.html', pdf: 'samples/quizzes/java-oop-quiz.pdf', img: 'quiz-java.png' },
  ];
  for (const q of quizzes) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(url(q.html), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(works, q.img) });
    await page.pdf({ path: path.join(site, q.pdf), format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log('rendered', q.img, 'and', q.pdf);
    await ctx.close();
  }

  // 4) Handwritten homework: PNG + PDF
  {
    const ctx = await browser.newContext({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5625 });
    const page = await ctx.newPage();
    await page.goto(url('samples/handwritten/homework-binary-search.html'), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.paper').screenshot({ path: path.join(site, 'samples/handwritten/homework-binary-search.png') });
    await page.pdf({ path: path.join(site, 'samples/handwritten/homework-binary-search.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log('rendered homework PNG + PDF');
    await ctx.close();
  }

  // 5) Handwritten homework cover (portfolio card)
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(path.join(root, 'samples-src/handwritten-cover.html')).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(works, 'homework-cover.png') });
    console.log('rendered homework-cover.png');
    await ctx.close();
  }

  await browser.close();
})();
