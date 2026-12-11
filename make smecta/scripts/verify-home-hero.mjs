import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// Home hero browser checks + screenshots. Uses an existing Playwright install and a running `npm run preview`.
const modulePath = process.env.PLAYWRIGHT_MODULE;
if (!modulePath) throw new Error('Set PLAYWRIGHT_MODULE to the installed Playwright index.mjs path.');
const { chromium } = await import(pathToFileURL(modulePath).href);
const origin = process.env.HERO_ORIGIN || 'http://127.0.0.1:4173';
const out = process.env.OUT || 'artifacts/home-hero';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/google/chrome/chrome', args: ['--no-sandbox'] });
const errors = [];
const results = [];
const prefix = lang => (lang === 'en' ? '' : `/${lang}`);

async function open({ lang = 'en', width = 1440, height = 1080, reducedMotion = 'no-preference', path = '/', touch = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion, ...(touch ? { hasTouch: true, isMobile: true } : {}) });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(`${lang}${path}@${width}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`${lang}${path}@${width}: ${m.text()}`); });
  await page.goto(`${origin}${prefix(lang)}${path}`);
  await page.locator('main h1').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
}
const noOverflow = async (page, at) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${at}: horizontal overflow`);
// Screenshots wait 2.5s, then for every finite hero (intro) animation to finish, so nothing is caught mid-fade.
const settle = async page => {
  await page.waitForTimeout(2500);
  await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity && a.effect.target?.closest?.('.home-hero')).map(a => a.finished.catch(() => {}))));
};
const realFolders = page => page.locator('.home-hero a.folder').evaluateAll(links => links.filter(a => !a.closest('[aria-hidden="true"]') && a.tabIndex >= 0).map(a => a.getAttribute('href')));
// Moves the loop to where the first copy folder of `type` matching `scope` (default: the SECOND group) is fully on
// screen and closest to the centre; returns its centre and href.
// The track keeps moving, so tests drive the mouse by coordinates instead of locator.hover() (which waits for "stable").
const copyTarget = (page, type = 'consultation', scope = '.hero-loop__group[aria-hidden="true"]') => page.locator('.hero-loop__track').evaluate((track, [type, scope]) => {
  const [loop] = track.getAnimations();
  const duration = loop.effect.getTiming().duration;
  const link = track.querySelector(`${scope} a.folder[data-type="${type}"]`);
  let best = null;
  for (let f = 0; f < 1; f += 0.002) {
    loop.currentTime = duration * f;
    const r = link.getBoundingClientRect();
    const miss = Math.abs(r.left + r.width / 2 - innerWidth / 2);
    if (r.left >= 8 && r.right <= innerWidth - 8 && (!best || miss < best.miss)) best = { f, miss };
  }
  if (!best) return null;
  loop.currentTime = duration * best.f;
  const r = link.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, href: link.getAttribute('href') };
}, [type, scope]);

try {
  // First visit: intro plays; desktop EN matches the approved layout.
  {
    const { context, page } = await open();
    assert.equal(await page.locator('.home-hero').evaluate(el => el.classList.contains('home-hero--intro')), true, 'intro on first load');
    await settle(page);
    assert.deepEqual(await realFolders(page), ['/guides', '/resources', '/consultation', '/opportunities'], 'exactly 4 focusable folders');
    assert.equal(await page.locator('.hero-loop__track').evaluate(el => getComputedStyle(el).animationName), 'hero-loop');
    assert.equal(await page.locator('.home-hero__sky img').getAttribute('fetchpriority'), 'high');
    assert.equal(await page.locator('.home-hero__sky img').getAttribute('loading'), null, 'sky image never lazy');
    await noOverflow(page, 'en@1440');
    await page.screenshot({ path: `${out}/home-en-1440.png` });

    // Tab order: folders, then the two CTAs.
    await page.locator('.home-hero__eyebrow').click();
    const order = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => document.activeElement.getAttribute('href')));
      if (i === 0) assert.equal(await page.locator('.hero-loop__track').evaluate(el => getComputedStyle(el).animationPlayState), 'paused', 'focus pauses the loop');
    }
    assert.deepEqual(order, ['/guides', '/resources', '/consultation', '/opportunities', '/consultation', '/guides'], 'Tab: folders then CTAs');
    await page.keyboard.press('Escape');

    // Copies: clickable (no inert) but hidden from assistive tech and out of the Tab order.
    const copies = await page.locator('.hero-loop a.folder').evaluateAll(links => links.filter(a => a.closest('[aria-hidden="true"]')).map(a => ({ inert: Boolean(a.closest('[inert]')), tabIndex: a.tabIndex })));
    assert.equal(copies.length, 12, '12 loop copies');
    assert.ok(copies.every(c => !c.inert && c.tabIndex === -1), 'copies: no inert, tabIndex -1, inside aria-hidden');

    // Hover a folder in the SECOND group: the loop pauses and that copy opens.
    await page.locator('.home-hero').evaluate(() => document.activeElement?.blur());
    const target = await copyTarget(page);
    assert.ok(target, 'a second-group copy is on screen');
    await page.mouse.move(target.x, target.y);
    await page.waitForTimeout(450);
    const copy = page.locator('.hero-loop__group[aria-hidden="true"] a.folder[data-type="consultation"]').first();
    assert.equal(await page.locator('.hero-loop__track').evaluate(el => getComputedStyle(el).animationPlayState), 'paused', 'hover pauses the loop');
    assert.notEqual(await copy.locator('.folder__front').evaluate(el => getComputedStyle(el).transform), 'none', 'copy pocket tilts open');
    assert.ok(await copy.locator('.folder__sheet').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m42 < 0), 'copy sheet slides up');
    assert.equal(await copy.locator('.folder__sheet span').evaluate(el => getComputedStyle(el).opacity), '1', '"Open" label shows on the copy');
    assert.match(await copy.locator('.folder__sheet').evaluate(el => getComputedStyle(el).alignItems), /^(flex-start|flow-start|start)$/, '"Open" sits at the top of the sheet');
    await page.screenshot({ path: `${out}/home-en-1440-hover-copy.png` });

    // Same tab: away and back → no intro.
    // Consultation needs no API, so the check runs against a bare vite preview too.
    await page.locator('header nav[aria-label="Primary"] a[href="/consultation"]').click();
    await page.waitForURL('**/consultation');
    await page.goBack();
    await page.locator('.home-hero').waitFor();
    assert.equal(await page.locator('.home-hero').evaluate(el => el.classList.contains('home-hero--intro')), false, 'no intro when returning in the same tab');
    await page.mouse.move(720, 1000); // off the navbar, so no hover underline in the shot
    await page.evaluate(() => scrollTo(0, 400));
    await page.waitForFunction(() => document.querySelector('.astep-navbar').dataset.surface === 'solid');
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${out}/home-scrolled-1440-navbar.png`, clip: { x: 0, y: 0, width: 1440, height: 160 } });
    await context.close();
    results.push('EN 1440: intro on first visit, 4 focusable folders, Tab folders → CTAs, focus/hover pause, copies clickable but aria-hidden + tabIndex -1, hovering a second-group copy opens it with "Open" at the top of the sheet, no intro on return, scroll → solid navbar, sky image eager + fetchpriority high: passed');
  }
  // Enter on a focused folder navigates to the localized route.
  {
    const { context, page } = await open({ lang: 'fr' });
    await page.locator('.hero-loop__group:not([aria-hidden]) > li:nth-child(4) a.folder').focus();
    await page.keyboard.press('Enter');
    await page.waitForURL('**/fr/opportunities');
    await context.close();
    results.push('FR: Enter on the focused Opportunities folder opens /fr/opportunities: passed');
  }
  // Clicking (mouse) and tapping (touch) a second-group copy navigates to the localized route.
  for (const lang of ['en', 'fr', 'ar']) {
    const { context, page } = await open({ lang });
    await settle(page);
    const target = await copyTarget(page);
    assert.equal(target?.href, `${prefix(lang)}/consultation`, `${lang}: copy href`);
    await page.mouse.move(target.x, target.y);
    await page.mouse.click(target.x, target.y);
    await page.waitForURL(url => new URL(url).pathname === target.href);
    await context.close();
  }
  {
    // At 390px only the first two second-group folders ever fit fully on screen, so tap a first-group copy (li[data-copy]).
    const { context, page } = await open({ lang: 'ar', width: 390, height: 844, touch: true });
    await settle(page);
    const target = await copyTarget(page, 'consultation', '.hero-loop__group:not([aria-hidden]) li[data-copy]');
    assert.ok(target, 'ar@390: a consultation copy is on screen');
    await page.touchscreen.tap(target.x, target.y);
    await page.waitForURL(url => new URL(url).pathname === '/ar/consultation');
    await context.close();
    results.push('Copies: click opens the localized route (EN, /fr, /ar) and one tap navigates on touch (AR 390): passed');
  }
  // Locales and widths.
  for (const [lang, width, height, shot] of [['ar', 1440, 1080, true], ['fr', 1440, 1080, true], ['en', 390, 844, true], ['ar', 390, 844, true], ['en', 320, 700, true], ['fr', 390, 844, false], ['en', 1024, 900, false], ['ar', 768, 900, false], ['fr', 320, 700, false]]) {
    const { context, page } = await open({ lang, width, height });
    await settle(page);
    const at = `${lang}@${width}`;
    await noOverflow(page, at);
    assert.equal(await page.locator('.hero-loop__track').evaluate(el => getComputedStyle(el).animationName), lang === 'ar' ? 'hero-loop-rtl' : 'hero-loop', `${at}: loop direction`);
    const clipped = await page.locator('.home-hero__ctas a, .home-hero__eyebrow, .home-hero__title').evaluateAll(els => els.filter(el => { const r = el.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || el.scrollWidth > el.clientWidth + 1; }).map(el => el.textContent));
    assert.deepEqual(clipped, [], `${at}: clipped hero text or CTAs`);
    assert.ok(await page.locator('.hero-line--fade').evaluate(el => { const r = el.getClientRects(); const prev = el.previousElementSibling.getClientRects(); return r[0].top - prev[prev.length - 1].top > parseFloat(getComputedStyle(el).fontSize) / 2; }), `${at}: faded line starts its own line`);
    if (height === 1080) assert.ok(await page.locator('.kinetic-trust-item').last().evaluate(el => el.getBoundingClientRect().bottom) <= 1080, `${at}: trust row inside 1080px`);
    if (lang === 'ar') {
      assert.equal(await page.locator('.home-hero__title').evaluate(el => getComputedStyle(el).fontWeight), '700', `${at}: Arabic headline weight`);
      assert.match(await page.locator('.home-hero__title').evaluate(el => getComputedStyle(el).fontFamily), /Arabic|Cairo/, `${at}: Cairo font`);
      assert.equal(await page.locator('.folder__emblem svg').first().evaluate(el => getComputedStyle(el).transform), 'matrix(-1, 0, 0, 1, 0, 0)', `${at}: emblem mirrored`);
      assert.equal(await page.locator('.folder__label').first().evaluate(el => getComputedStyle(el).transform), 'none', `${at}: text not mirrored`);
      // Label sits bottom-right (right-aligned), emblem top-left.
      const [label, emblem, front] = await page.locator('.hero-loop__group:not([aria-hidden]) a.folder').first().evaluate(f => ['.folder__label', '.folder__emblem', '.folder__front'].map(s => f.querySelector(s).getBoundingClientRect().toJSON()));
      assert.ok(front.right - label.right < front.width / 4 && label.left - front.left > front.width / 3, `${at}: label on the right`);
      assert.ok(emblem.left - front.left < front.width / 4, `${at}: emblem on the left`);
    }
    assert.equal(await page.locator('.home-hero .folder__index').count(), 0, `${at}: no folder index`);
    if (shot) await page.screenshot({ path: `${out}/home-${lang}-${width}.png` });
    await context.close();
  }
  results.push('AR/FR/EN at 1440/1024/768/390/320: no horizontal scroll, no clipped CTAs or headline, loop reversed in RTL, faded line on its own line, trust row inside 1080px, Cairo 700, mirrored emblems, unmirrored text, label right / emblem left in RTL, no folder index: passed');
  // Reduced motion: static row, no intro, copies hidden.
  {
    const { context, page } = await open({ reducedMotion: 'reduce' });
    await page.waitForTimeout(300);
    assert.equal(await page.locator('.hero-loop__track').evaluate(el => getComputedStyle(el).animationName), 'none');
    assert.equal(await page.locator('.home-hero__eyebrow').evaluate(el => getComputedStyle(el).animationName), 'none');
    assert.equal(await page.locator('.home-hero a.folder').evaluateAll(as => as.filter(a => a.getBoundingClientRect().width > 0).length), 4, 'only the 4 real folders render');
    await page.screenshot({ path: `${out}/home-reduced-motion-1440.png` });
    await context.close();
    const mobile = await open({ reducedMotion: 'reduce', width: 390, height: 844 });
    assert.equal(await mobile.page.locator('.hero-loop').evaluate(el => getComputedStyle(el).scrollSnapType), 'x mandatory');
    await noOverflow(mobile.page, 'reduced@390');
    await mobile.context.close();
    results.push('Reduced motion: no intro, no loop, 4 real folders only (static row on desktop, x-mandatory snap row on mobile): passed');
  }
  // Light pages keep the solid white pill.
  {
    const contact = await open({ path: '/contact', width: 1440, height: 1080 });
    assert.equal(await contact.page.locator('.astep-navbar').getAttribute('data-surface'), 'solid');
    await contact.page.screenshot({ path: `${out}/contact-1440-navbar.png`, clip: { x: 0, y: 0, width: 1440, height: 160 } });
    await contact.context.close();
    const consultation = await open({ path: '/consultation', width: 390, height: 844 });
    assert.equal(await consultation.page.locator('.astep-navbar').getAttribute('data-surface'), 'solid');
    await consultation.page.screenshot({ path: `${out}/consultation-390-navbar.png`, clip: { x: 0, y: 0, width: 390, height: 160 } });
    await consultation.context.close();
    results.push('Contact 1440 and Consultation 390: solid white pill: passed');
  }
  assert.deepEqual(errors, [], 'no page or console errors');
  console.log(results.join('\n'));
  console.log('HOME_HERO_CHECKS_PASSED');
} finally { await browser.close(); }
