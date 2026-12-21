const { chromium } = require('playwright-core');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const root = path.resolve(__dirname, '../site');
const shots = path.resolve(__dirname, 'shots');
fs.mkdirSync(shots, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.zip': 'application/zip',
  '.csv': 'text/csv; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json'
};

const server = http.createServer((req, res) => {
  try {
    const u = new URL(req.url, 'http://local');
    let rel = decodeURIComponent(u.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.normalize(path.join(root, rel));
    if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404');
    }
    const stat = fs.statSync(file);
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range;
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      let start = m && m[1] ? parseInt(m[1], 10) : 0;
      let end = m && m[2] ? parseInt(m[2], 10) : stat.size - 1;
      if (isNaN(start) || isNaN(end) || start > end || start >= stat.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
        return res.end();
      }
      end = Math.min(end, stat.size - 1);
      res.writeHead(206, {
        'Content-Type': type,
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1
      });
      fs.createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  } catch (e) {
    res.writeHead(500);
    res.end(String(e));
  }
});

const failures = [];
const notes = [];
function assert(cond, msg) {
  if (!cond) failures.push(msg);
  console.log((cond ? '  ok  ' : ' FAIL ') + msg);
}
function watch(page, label) {
  // The local static test server has no PHP, so /api/* 404s are expected here only.
  const isLocalApi = (url) => /\/api\//.test(url) && /^http:\/\/127\.0\.0\.1:/.test(url);
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const loc = m.location() ? m.location().url : '';
    if (isLocalApi(loc)) return;
    failures.push(`[${label}] console: ${m.text()}`);
  });
  page.on('pageerror', (e) => failures.push(`[${label}] pageerror: ${e.message}`));
  page.on('requestfailed', (r) => {
    const err = r.failure() ? r.failure().errorText : '';
    // Closing the gym modal aborts the in-flight video range request on purpose
    if (err === 'net::ERR_ABORTED' && /\/assets\/video\//.test(r.url())) return;
    failures.push(`[${label}] requestfailed: ${r.url()} ${err}`);
  });
  page.on('response', (r) => {
    if (r.status() >= 400 && !isLocalApi(r.url())) failures.push(`[${label}] HTTP ${r.status()} ${r.url()}`);
  });
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  console.log('server', base);

  const browser = await chromium.launch({ executablePath: CHROME, headless: true });

  // ============================================================
  // DESKTOP
  // ============================================================
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  watch(page, 'desktop');
  await page.goto(base + '/index.html', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await wait(300);

  const deskOverflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  assert(deskOverflow.sw <= deskOverflow.cw + 1, `desktop no horizontal overflow (${deskOverflow.sw}/${deskOverflow.cw})`);

  const fontsOk = await page.evaluate(() => document.fonts.check('900 40px Alexandria') && document.fonts.check('600 16px "IBM Plex Sans Arabic"'));
  assert(fontsOk, 'local fonts loaded (Alexandria + IBM Plex Sans Arabic)');

  await page.screenshot({ path: path.join(shots, 'desktop-hero.png') });
  const sections = [['#services', 'desktop-services'], ['#works', 'desktop-works'], ['#pricing', 'desktop-pricing'], ['#process', 'desktop-process'], ['#request', 'desktop-request'], ['#faq', 'desktop-faq'], ['#contact', 'desktop-contact'], ['.site-footer', 'desktop-footer']];
  for (const [sel, name] of sections) {
    const el = page.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    await wait(150);
    await el.screenshot({ path: path.join(shots, `${name}.png`) });
  }
  // Trigger lazy-loaded work covers
  for (const card of await page.locator('.work-card').all()) {
    await card.scrollIntoViewIfNeeded();
    await wait(80);
  }
  await wait(350);
  const badImgs = await page.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')));
  assert(badImgs.length === 0, 'all images loaded' + (badImgs.length ? ': ' + badImgs.join(', ') : ''));
  console.log('desktop section screenshots saved');

  // Contact config
  const contactState = await page.evaluate(() => ({
    noticeHidden: document.getElementById('configNotice').hidden,
    waText: document.getElementById('ccWaText').textContent.trim(),
    igHidden: document.querySelector('.contact-card[data-contact="instagram"]').hidden,
    fbHidden: document.querySelector('.contact-card[data-contact="facebook"]').hidden,
    waCardHref: document.querySelector('.contact-card[data-contact="whatsapp"]').getAttribute('href'),
    heroWaHref: document.querySelector('.hero-ctas [data-wa]').getAttribute('href')
  }));
  assert(contactState.noticeHidden, 'config notice hidden when WhatsApp configured');
  assert(contactState.heroWaHref.startsWith('https://wa.me/970592533678?text='), `hero WhatsApp CTA uses configured number (${contactState.heroWaHref.slice(0, 46)}…)`);
  assert(contactState.waCardHref === 'https://wa.me/970592533678', `contact WhatsApp card links to number (${contactState.waCardHref})`);
  assert(contactState.waText.includes('970592533678'), `contact WhatsApp card shows number (${contactState.waText})`);
  assert(contactState.igHidden && contactState.fbHidden, 'empty Instagram/Facebook cards are hidden');

  // Student subscription plans (by duration: 1 month / 2 months / 3-month semester)
  const plansState = await page.evaluate(() => ({
    count: document.querySelectorAll('.plan-grid .plan-card').length,
    featured: document.querySelectorAll('.plan-grid .plan-card.price-featured').length,
    links: [...document.querySelectorAll('.plan-grid .plan-card [data-wa]')].map((a) => a.getAttribute('href') || ''),
    hasPlansAnchor: !!document.getElementById('plans'),
    prices: [...document.querySelectorAll('.plan-grid .plan-card .pc-price b')].map((b) => b.textContent.trim()),
    text: document.querySelector('.plan-grid').textContent
  }));
  assert(plansState.count === 3, `3 student subscription plans (got ${plansState.count})`);
  assert(plansState.featured === 1, `one featured plan (got ${plansState.featured})`);
  assert(plansState.hasPlansAnchor, '#plans anchor exists');
  assert(plansState.links.length === 3 && plansState.links.every((h) => h.startsWith('https://wa.me/970592533678?text=')), 'plan CTAs open WhatsApp with configured number');
  assert(plansState.prices.join(',') === '150,180,230', `plan prices are 150/180/230 (got ${plansState.prices.join(',')})`);
  assert(['حتى 20', 'حتى 30', 'حتى 40'].every((t) => plansState.text.includes(t)), 'plan caps 20/30/40 quizzes-or-projects present');
  assert(plansState.text.includes('دفعة وحدة') || plansState.text.includes('دفعات شهرية'), 'monthly installment option mentioned');

  // Filters
  await page.evaluate(() => document.getElementById('works').scrollIntoView());
  await wait(150);
  const workVisible = () => page.evaluate(() => ({
    cards: [...document.querySelectorAll('.work-card')].filter((c) => !c.hidden).length,
    cta: !document.querySelector('.work-cta').hidden,
    visibleTotal: [...document.querySelectorAll('.works-grid > *')].filter((c) => !c.hidden).length
  }));
  await page.click('.filter-btn[data-filter="quiz"]');
  let st = await workVisible();
  assert(st.cards === 3 && st.cta === false && st.visibleTotal === 3, `filter quiz -> 3 cards (got ${JSON.stringify(st)})`);
  await page.click('.filter-btn[data-filter="software"]');
  st = await workVisible();
  assert(st.cards === 4 && st.cta === false && st.visibleTotal === 4, `filter software -> 4 cards (got ${JSON.stringify(st)})`);
  await page.click('.filter-btn[data-filter="homework"]');
  st = await workVisible();
  assert(st.cards === 1 && st.cta === false && st.visibleTotal === 1, `filter homework -> 1 card (got ${JSON.stringify(st)})`);
  await page.click('.filter-btn[data-filter="all"]');
  st = await workVisible();
  assert(st.cards === 8 && st.cta === true && st.visibleTotal === 9, `filter all -> 8 cards + CTA (got ${JSON.stringify(st)})`);

  // FAQ accordion
  await page.locator('#faq').scrollIntoViewIfNeeded();
  let faqState = await page.evaluate(() => [...document.querySelectorAll('.faq-item')].map((i) => i.classList.contains('open')));
  assert(faqState[0] === true && faqState[1] === false, `FAQ initial state (${JSON.stringify(faqState)})`);
  await page.click('#faq2-btn');
  await wait(400);
  faqState = await page.evaluate(() => [...document.querySelectorAll('.faq-item')].map((i) => i.classList.contains('open')));
  assert(faqState[0] === false && faqState[1] === true, `FAQ opens item 2 and closes item 1 (${JSON.stringify(faqState)})`);
  await page.click('#faq2-btn');
  await wait(400);
  faqState = await page.evaluate(() => [...document.querySelectorAll('.faq-item')].map((i) => i.classList.contains('open')));
  assert(faqState.every((v) => v === false), 'FAQ closes on second click');

  // Request form → WhatsApp
  await page.locator('#request').scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    window.__opened = [];
    window.open = (url) => { window.__opened.push(String(url)); return null; };
  });
  await page.click('#requestForm .rf-submit');
  await wait(150);
  let formState = await page.evaluate(() => ({
    opened: window.__opened.length,
    statusHidden: document.getElementById('reqStatus').hidden,
    focusId: document.activeElement ? document.activeElement.id : '',
    nameMsg: document.getElementById('reqName').validationMessage
  }));
  assert(formState.opened === 0 && formState.statusHidden, `request form: empty submit is blocked (${JSON.stringify(formState)})`);
  assert(formState.focusId === 'reqName' && formState.nameMsg.length > 0, 'request form: focuses first invalid field with message');

  await page.fill('#reqName', 'سارة');
  await page.fill('#reqMajor', 'إدارة أعمال');
  await page.selectOption('#reqType', { label: 'تقرير وتوثيق' });
  await page.fill('#reqSubject', 'إدارة استراتيجية');
  await page.fill('#reqDue', '2027-01-15');
  await page.selectOption('#reqSource', 'إنستغرام');
  await page.fill('#reqDetails', 'قصير');
  await page.click('#requestForm .rf-submit');
  await wait(150);
  formState = await page.evaluate(() => ({
    opened: window.__opened.length,
    statusHidden: document.getElementById('reqStatus').hidden,
    focusId: document.activeElement ? document.activeElement.id : '',
    detailsMsg: document.getElementById('reqDetails').validationMessage
  }));
  assert(formState.opened === 0 && formState.statusHidden && formState.focusId === 'reqDetails', `request form: short details blocked (${JSON.stringify(formState)})`);

  await page.fill('#reqDetails', 'تقرير عن دراسة حالة لشركة محلية مع المراجع والتوثيق الكامل');
  await page.click('#requestForm .rf-submit');
  await wait(250);
  const reqResult = await page.evaluate(() => {
    const opened = window.__opened.slice();
    const st = document.getElementById('reqStatus');
    let text = '';
    try { text = new URL(opened[0]).searchParams.get('text') || ''; } catch (e) {}
    return {
      opened,
      text,
      statusHidden: st.hidden,
      statusOk: st.classList.contains('is-ok'),
      statusHasLink: !!st.querySelector('a[href^="https://wa.me/"]'),
      linkHref: st.querySelector('a') ? st.querySelector('a').getAttribute('href') : ''
    };
  });
  assert(reqResult.opened.length === 1 && reqResult.opened[0].startsWith('https://wa.me/970592533678?text='), 'request form: submit opens wa.me with configured number');
  const mustContain = ['سارة', 'إدارة أعمال', 'تقرير وتوثيق', 'إدارة استراتيجية', '15/01/2027', 'إنستغرام', 'تقرير عن دراسة حالة'];
  const missingParts = mustContain.filter((p) => !reqResult.text.includes(p));
  assert(missingParts.length === 0, 'request form: message contains all entered details' + (missingParts.length ? ' missing: ' + missingParts.join(', ') : ''));
  assert(!reqResult.statusHidden && reqResult.statusOk && reqResult.statusHasLink && reqResult.linkHref === reqResult.opened[0], 'request form: success status with fallback link shown');
  notes.push('request message sample: ' + reqResult.text.replace(/\n+/g, ' | ').slice(0, 140) + '…');
  await page.screenshot({ path: path.join(shots, 'desktop-request-filled.png') });
  await page.evaluate(() => { document.getElementById('requestForm').reset(); });

  // Modal loop over all works
  const ids = ['gym', 'currency', 'java-library', 'taskflow', 'quiz-python', 'quiz-sql', 'quiz-java', 'handwritten'];
  for (const id of ids) {
    await page.evaluate((wid) => {
      const btn = document.querySelector(`.work-card[data-work="${wid}"] .work-cover`);
      if (btn) btn.click();
    }, id);
    await page.waitForSelector('.modal.open');
    await page.waitForFunction(() => {
      const t = document.querySelector('#modalTitle');
      return t && t.textContent.trim().length > 3;
    });
    await page.waitForFunction(() => [...document.querySelectorAll('#modalContent img')].every((i) => i.complete));
    await wait(250);
    const info = await page.evaluate(async () => {
      const title = document.querySelector('#modalTitle').textContent.trim();
      const hash = location.hash;
      const imgs = [...document.querySelectorAll('#modalContent img')].map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 }));
      const links = [...document.querySelectorAll('#modalContent a[href]')].map((a) => ({
        href: a.getAttribute('href'),
        download: a.hasAttribute('download'),
        text: a.textContent.trim().replace(/\s+/g, ' ')
      }));
      const checked = [];
      for (const href of [...new Set(links.map((l) => l.href).filter((h) => h && !h.startsWith('#') && new URL(h, location.href).origin === location.origin))]) {
        try {
          const r = await fetch(href);
          checked.push({ href, status: r.status, type: r.headers.get('content-type') || '' });
        } catch (e) {
          checked.push({ href, status: 'ERR' });
        }
      }
      return { title, hash, imgs, links, checked };
    });
    assert(info.hash === `#work-${id}`, `modal ${id}: hash set (${info.hash})`);
    assert(info.title.length > 3, `modal ${id}: title "${info.title}"`);
    assert(info.imgs.every((i) => i.ok), `modal ${id}: all ${info.imgs.length} images loaded` + (info.imgs.some((i) => !i.ok) ? ' -> ' + JSON.stringify(info.imgs.filter((i) => !i.ok)) : ''));
    assert(info.checked.every((c) => c.status === 200 || c.status === 206), `modal ${id}: resources reachable (${info.checked.length})` + (info.checked.some((c) => c.status !== 200 && c.status !== 206) ? ' -> ' + JSON.stringify(info.checked.filter((c) => c.status !== 200 && c.status !== 206)) : ''));
    notes.push(`modal ${id}: ${info.checked.length} resource links, ${info.links.filter((l) => l.download).length} download(s)`);

    if (id === 'gym') {
      const video = await page.evaluate(() => {
        const v = document.querySelector('#workModal video');
        if (!v) return null;
        return { readyState: v.readyState, src: v.currentSrc || (v.querySelector('source') ? v.querySelector('source').getAttribute('src') : ''), duration: v.duration };
      });
      assert(video && video.src.includes('gym-demo.mp4'), 'gym modal: video element present and loaded (' + JSON.stringify(video) + ')');
      await page.screenshot({ path: path.join(shots, 'desktop-modal-gym.png') });
    }
    if (id === 'quiz-python') await page.screenshot({ path: path.join(shots, 'desktop-modal-quiz.png') });
    if (id === 'handwritten') await page.screenshot({ path: path.join(shots, 'desktop-modal-handwritten.png') });
    if (id === 'taskflow') {
      const live = info.links.find((l) => l.href.includes('samples/taskflow/index.html'));
      assert(!!live, 'taskflow modal: live demo link present');
    }

    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('#workModal').classList.contains('open'));
    assert(await page.evaluate(() => location.hash === '#works'), `modal ${id}: closed with hash #works`);
  }

  // Open from footer link + focus check
  await page.evaluate(() => document.querySelector('.footer-links [data-work-open="currency"]').click());
  await page.waitForSelector('.modal.open');
  assert((await page.locator('#modalTitle').textContent()).includes('تحويل العملات'), 'footer link opens currency modal');
  await page.click('.modal-close');
  await page.waitForFunction(() => !document.querySelector('#workModal').classList.contains('open'));

  // Deep link
  const deep = await ctx.newPage();
  watch(deep, 'deep-link');
  await deep.goto(base + '/index.html#work-quiz-python', { waitUntil: 'load' });
  await deep.waitForSelector('.modal.open');
  assert((await deep.locator('#modalTitle').textContent()).includes('Python'), 'deep link #work-quiz-python opens Python quiz modal');
  await deep.keyboard.press('Escape');
  await deep.waitForFunction(() => !document.querySelector('#workModal').classList.contains('open'));
  assert(deep.url().endsWith('#works'), 'deep link close resets hash to #works');
  await deep.close();
  await ctx.close();

  // ============================================================
  // MOBILE
  // ============================================================
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const m = await mctx.newPage();
  watch(m, 'mobile');
  await m.goto(base + '/index.html', { waitUntil: 'load' });
  await m.evaluate(() => document.fonts.ready);
  await wait(300);
  const mOverflow = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bw: document.body.scrollWidth }));
  assert(mOverflow.sw <= mOverflow.cw + 1 && mOverflow.bw <= mOverflow.cw + 1, `mobile no horizontal overflow (${JSON.stringify(mOverflow)})`);
  const offEls = await m.evaluate(() => {
    const cw = document.documentElement.clientWidth;
    return [...document.querySelectorAll('main > section, .site-footer')].map((s) => {
      const r = s.getBoundingClientRect();
      return { cls: s.className || s.id, left: Math.round(r.left), right: Math.round(r.right), cw };
    }).filter((x) => x.left < -1 || x.right > x.cw + 1);
  });
  assert(offEls.length === 0, 'mobile sections within viewport' + (offEls.length ? ' -> ' + JSON.stringify(offEls) : ''));
  await m.screenshot({ path: path.join(shots, 'mobile-hero.png') });
  for (const [sel, name] of [['#services', 'mobile-services'], ['#works', 'mobile-works'], ['#pricing', 'mobile-pricing'], ['#process', 'mobile-process'], ['#request', 'mobile-request'], ['#contact', 'mobile-contact']]) {
    const el = m.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    await wait(150);
    await el.screenshot({ path: path.join(shots, `${name}.png`) });
  }

  await m.evaluate(() => window.scrollTo(0, 0));
  await wait(150);
  await m.click('#menuBtn');
  await wait(200);
  const menuOpen = await m.evaluate(() => document.body.classList.contains('nav-open') && getComputedStyle(document.querySelector('#mainNav')).visibility === 'visible');
  assert(menuOpen, 'mobile menu opens');
  await m.screenshot({ path: path.join(shots, 'mobile-menu.png') });
  await m.click('#mainNav a[href="#services"]');
  await wait(350);
  assert(!(await m.evaluate(() => document.body.classList.contains('nav-open'))), 'mobile menu closes after tapping a link');

  await m.evaluate(() => window.scrollTo(0, 0));
  await wait(100);
  await m.locator('.work-card[data-work="taskflow"] .work-cover').click();
  await m.waitForSelector('.modal.open');
  await wait(350);
  const mDialog = await m.evaluate(() => {
    const d = document.querySelector('.modal-dialog').getBoundingClientRect();
    return { left: Math.round(d.left), right: Math.round(d.right), cw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth };
  });
  assert(mDialog.left >= 0 && mDialog.right <= mDialog.cw + 1, `mobile modal fits viewport (${JSON.stringify(mDialog)})`);
  await m.screenshot({ path: path.join(shots, 'mobile-modal.png') });
  await m.click('.modal-close');
  await m.waitForFunction(() => !document.querySelector('#workModal').classList.contains('open'));
  await mctx.close();

  // ============================================================
  // TASKFLOW LIVE APP
  // ============================================================
  const tctx = await browser.newContext({ viewport: { width: 1280, height: 920 }, reducedMotion: 'reduce' });
  const tp = await tctx.newPage();
  watch(tp, 'taskflow');
  await tp.goto(base + '/samples/taskflow/index.html', { waitUntil: 'load' });
  await tp.evaluate(() => localStorage.clear());
  await tp.reload({ waitUntil: 'load' });
  await tp.waitForSelector('.task');
  assert((await tp.locator('.task').count()) === 4, 'taskflow: 4 seeded tasks');

  await tp.fill('#taskTitle', 'واجب تجريبي — اختبار');
  await tp.selectOption('#taskSubject', 'رياضيات');
  await tp.selectOption('#taskPriority', 'high');
  const due = await tp.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 2); return d.toISOString().slice(0, 10); });
  await tp.fill('#taskDue', due);
  await tp.click('#taskForm button[type="submit"]');
  await tp.waitForFunction(() => document.querySelectorAll('.task').length === 5);
  assert(true, 'taskflow: add task -> 5 tasks');

  const newTask = tp.locator('.task', { hasText: 'واجب تجريبي' });
  await newTask.locator('[data-action="toggle"]').click();
  await wait(200);
  assert((await newTask.locator('[data-action="toggle"]').getAttribute('aria-checked')) === 'true', 'taskflow: toggle task complete');

  await tp.fill('#searchInput', 'تجريبي');
  await wait(250);
  assert((await tp.locator('.task').count()) === 1, 'taskflow: search filters to 1 task');
  await tp.fill('#searchInput', '');
  await wait(200);

  await tp.reload({ waitUntil: 'load' });
  await tp.waitForSelector('.task');
  assert((await tp.locator('.task').count()) === 5, 'taskflow: tasks persist after reload');
  const persistedDone = await tp.locator('.task', { hasText: 'واجب تجريبي' }).locator('[data-action="toggle"]').getAttribute('aria-checked');
  assert(persistedDone === 'true', 'taskflow: completed state persists');

  await tp.locator('.tab[data-filter="done"]').click();
  await wait(200);
  const doneCount = await tp.locator('.task').count();
  assert(doneCount === 2, `taskflow: done filter -> 2 completed tasks (got ${doneCount})`);
  await tp.locator('.tab[data-filter="all"]').click();
  await wait(150);

  await tp.locator('.task', { hasText: 'واجب تجريبي' }).locator('[data-action="delete"]').click();
  await tp.waitForFunction(() => document.querySelectorAll('.task').length === 4);
  assert(true, 'taskflow: delete task -> 4 tasks');
  await tp.screenshot({ path: path.join(shots, 'taskflow-live.png') });
  await tctx.close();

  await browser.close();
  server.close();

  console.log('\n--- NOTES ---');
  notes.forEach((n) => console.log(' - ' + n));
  console.log('\n--- RESULT ---');
  if (failures.length) {
    console.log(`FAILURES (${failures.length}):`);
    failures.forEach((f) => console.log(' - ' + f));
    process.exitCode = 1;
  } else {
    console.log('ALL CHECKS PASSED');
  }
})().catch((e) => {
  console.error('FATAL', e);
  try { server.close(); } catch (_) {}
  process.exit(1);
});
