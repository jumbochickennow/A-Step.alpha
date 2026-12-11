import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Uses an existing Playwright installation and a running preview (npm run preview); nothing is added to package.json.
const modulePath = process.env.PLAYWRIGHT_MODULE || '/home/djouadimounsaf/.cache/ms-playwright-go/1.57.0/package/index.mjs';
const { chromium } = await import(modulePath.startsWith('/') ? modulePath : pathToFileURL(modulePath).href);
const origin = process.env.NAVBAR_ORIGIN || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/google/chrome/chrome', args: ['--no-sandbox'] });
const errors = [];

// Expected pill surface at the top of each page: glass on Home (sky), dark on other dark pages, solid on light pages.
const routes = [['', 'glass'], ['/opportunities', 'dark'], ['/guides', 'dark'], ['/contact', 'solid'], ['/consultation', 'solid'], ['/resources', 'solid']];
const extraDark = ['/privacy', '/terms', '/unsubscribe', '/no-such-page'];
const prefix = locale => (locale === 'en' ? '' : `/${locale}`);
const navState = page => page.locator('.astep-navbar').evaluate(header => {
  const pill = header.querySelector('.navbar-pill');
  const r = pill.getBoundingClientRect();
  const primary = header.querySelector('nav[aria-label="Primary"]');
  const visibleLogo = [...header.querySelectorAll('.brand-logo')].find(img => getComputedStyle(img).opacity === '1');
  const controls = [...header.querySelectorAll('a,button')].filter(el => el.getBoundingClientRect().width > 0);
  return {
    height: header.getBoundingClientRect().height,
    surface: header.dataset.surface,
    pillOffset: Math.abs(r.left + r.width / 2 - innerWidth / 2),
    links: getComputedStyle(primary).display === 'none' ? [] : [...primary.querySelectorAll('a')].map(a => a.getAttribute('href')),
    logo: visibleLogo?.getAttribute('src'),
    lazyLogo: [...header.querySelectorAll('img')].some(img => img.loading === 'lazy'),
    switcher: getComputedStyle(header.querySelector('.navbar-languages')).backgroundColor,
    clipped: controls.some(el => { const b = el.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth; }),
    // Every visible control must sit inside the pill (a control spilling past its edge is clipped visually).
    outsidePill: controls.filter(el => { const b = el.getBoundingClientRect(); return b.left < r.left - 0.5 || b.right > r.right + 0.5; }).map(el => el.textContent.trim() || el.getAttribute('aria-label')),
  };
});

try {
  const page = await browser.newPage({ locale: 'en-US', reducedMotion: 'no-preference' });
  page.on('pageerror', error => errors.push(error.message));
  for (const locale of ['en', 'fr', 'ar']) {
    for (const [route, surface] of routes) {
      await page.goto(`${origin}${prefix(locale)}${route || '/'}`);
      await page.locator('main h1').waitFor();
      for (const width of [1440, 1280, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => scrollTo(0, 0));
        await page.waitForFunction(s => document.querySelector('.astep-navbar').dataset.surface === s, surface);
        const state = await navState(page);
        const at = `${locale}${route || '/'}@${width}`;
        assert.equal(state.height, 80, `${at}: header height`);
        assert.equal(state.surface, surface, `${at}: surface`);
        assert.ok(state.pillOffset < 1.5, `${at}: pill centred (off by ${state.pillOffset}px)`);
        assert.match(state.logo, surface === 'solid' ? /logo-blue/ : /logo-white/, `${at}: logo matches surface`);
        assert.equal(state.lazyLogo, false, `${at}: navbar logo must load eagerly`);
        assert.equal(state.switcher, 'rgba(26, 43, 74, 0.85)', `${at}: navy language pill`);
        assert.equal(state.clipped, false, `${at}: clipped controls`);
        assert.deepEqual(state.outsidePill, [], `${at}: controls outside the pill`);
        if (width >= 1024) assert.deepEqual(state.links, ['/guides', '/opportunities', '/resources', '/consultation', '/contact'].map(p => `${prefix(locale)}${p}`), `${at}: desktop links`);
        else assert.deepEqual(state.links, [], `${at}: desktop links hidden`);
      }
      if (route === '' || route === '/guides') {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.evaluate(() => scrollTo(0, 400));
        await page.waitForFunction(() => document.querySelector('.astep-navbar').dataset.surface === 'solid');
        // Let the logo cross-fade finish before reading which logo is visible.
        await page.waitForFunction(() => getComputedStyle(document.querySelector('.astep-navbar .brand-logo--blue')).opacity === '1').catch(() => {});
        assert.match((await navState(page)).logo, /logo-blue/, `${locale}${route}: blue logo once scrolled`);
      }
    }
    for (const route of extraDark) {
      await page.goto(`${origin}${prefix(locale)}${route}`);
      await page.locator('main h1').waitFor();
      await page.evaluate(() => scrollTo(0, 0));
      assert.equal((await navState(page)).surface, 'dark', `${locale}${route}: dark surface`);
    }
    await page.goto(`${origin}${prefix(locale)}/guides`);
    await page.locator('main h1').waitFor();
    await page.setViewportSize({ width: 390, height: 900 });
    await page.locator('header button[aria-haspopup="dialog"]').click();
    const drawer = page.locator('.navbar-drawer');
    await drawer.waitFor();
    assert.equal(await drawer.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)');
    assert.equal(await drawer.evaluate(el => getComputedStyle(el).animationName), 'navbar-slide-in');
    assert.equal(await drawer.evaluate(el => getComputedStyle(el).getPropertyValue('--drawer-entry').trim()), locale === 'ar' ? '-100%' : '100%');
    assert.deepEqual(await drawer.locator('nav a').evaluateAll(links => links.map(a => a.getAttribute('href'))),
      ['/opportunities', '/guides', '/contact', '/resources', '/consultation'].map(p => `${prefix(locale)}${p}`), 'drawer keeps every page, including Contact');
    await page.keyboard.press('Escape');
    await drawer.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('header button[aria-haspopup="dialog"]').evaluate(el => el === document.activeElement), true, 'focus returns to the menu button');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('header button[aria-haspopup="dialog"]').click();
    await drawer.waitFor();
    assert.equal(await drawer.evaluate(el => getComputedStyle(el).animationName), 'none');
    await drawer.locator('nav a').filter({ hasText: locale === 'ar' ? 'الاستشارة' : 'Consultation' }).click();
    await page.waitForURL('**/consultation');
    await drawer.waitFor({ state: 'hidden' });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
  await page.locator('header .navbar-languages button').filter({ hasText: /^EN$/ }).click();
  await page.waitForURL(`${origin}/consultation`);
  assert.deepEqual(errors, []);
  console.log('NAVBAR PASS: 6 pages × 3 languages × 6 widths (glass/dark/solid surfaces, centred pill, 5 desktop links, eager logo matching the surface), scroll → solid, dark on Privacy/Terms/Unsubscribe/404, drawer with Contact, RTL slide, reduced motion, focus return, language switch.');
} finally { await browser.close(); }
