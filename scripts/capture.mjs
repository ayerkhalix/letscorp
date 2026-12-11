import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('../verification/', import.meta.url));
const pictures = path.join(root, 'screenshots');
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:3118/';
const names = ['work', 'chat', 'see', 'create', 'explore', 'share', 'eat', 'tagay'];
const desktop = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };
const chrome = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
await mkdir(pictures, { recursive: true });

const wait = (page, ms = 220) => page.waitForTimeout(ms);
const shot = (page, name) => page.screenshot({ path: path.join(pictures, name + '.png') });
const hero = '.hero-studio';
const orbit = '#ecosystem .orbit';
const story = '#platform-stories';
const storyStage = '.story-sticky';

async function open(page, hash = '') {
  const response = await page.goto(origin + hash, { waitUntil: 'load' });
  if (!response?.ok() && response !== null) throw new Error('Preview returned ' + response.status());
  await page.evaluate(() => document.fonts.ready);
  await page.locator(story + '[data-story-mode]').waitFor({ state: 'attached' });
  if (!hash) {
    await page.locator('[data-assembly-stage][data-render="live"]').waitFor({ state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.assembly-canvas')).opacity === '1');
  }
  await wait(page, 220);
}

async function geometry(page, section, stage) {
  return page.locator(section).evaluate((root, selector) => {
    const sticky = root.querySelector(selector);
    const offset = parseFloat(getComputedStyle(sticky).top) || 0;
    return { start: scrollY + root.getBoundingClientRect().top - offset, runway: root.offsetHeight - sticky.offsetHeight };
  }, stage);
}

async function to(page, section, stage, progress, duration = 0) {
  const { start, runway } = await geometry(page, section, stage);
  await page.evaluate(([goal, ms]) => new Promise((finish) => {
    const previous = scrollY;
    const start = performance.now();
    function frame(now) {
      const t = ms ? Math.min(1, (now - start) / ms) : 1;
      window.scrollTo({ top: previous + (goal - previous) * t * t * (3 - 2 * t), behavior: 'instant' });
      if (t < 1) requestAnimationFrame(frame);
      else finish();
    }
    requestAnimationFrame(frame);
  }), [Math.max(0, Math.round(start + runway * progress)), duration]);
}

async function swipe(cdp, x, y, dx, dy) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let n = 1; n <= 13; n += 1) {
    await new Promise((resolve) => setTimeout(resolve, 13));
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x + dx * n / 13, y: y + dy * n / 13 }],
    });
  }
  await new Promise((resolve) => setTimeout(resolve, 95));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function draw(page, selector, attr) {
  return Number(await page.locator(selector).getAttribute(attr));
}

async function panelStop(page, number) {
  return draw(page, `${story} [data-panel-number="${number}"]`, 'data-scroll-stop');
}

function waitForPanel(page, number) {
  return page.locator(`${story}[data-active-panel="${number}"]`).waitFor({ state: 'attached', timeout: 7000 });
}

async function frameCard(page) {
  await page.locator(story).evaluate((section) => section.scrollIntoView({ block: 'start', behavior: 'instant' }));
}

async function flowStills() {
  for (const viewport of [
    { width: 1920, height: 1080 }, desktop, { width: 1280, height: 800 },
    { width: 768, height: 1024 }, phone, { width: 360, height: 800 },
  ]) {
    const mobile = viewport.width < 850;
    const page = await chrome.newPage({ viewport, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 1 });
    try {
      await open(page);
      await shot(page, 'intro-' + viewport.width);
      if (viewport.width === desktop.width) {
        await to(page, '.hero', hero, .087);
        await wait(page, 620);
        await shot(page, 'assembly-first-gesture');
        await to(page, '.hero', hero, .48, 650);
        await wait(page, 800);
        await shot(page, 'assembly-orbiting');
      }
      await to(page, '.hero', hero, .972);
      await wait(page, 950);
      await shot(page, 'hero-' + viewport.width);
      if (viewport.width === desktop.width) {
        await page.mouse.move(1185, 410);
        await wait(page, 240);
        await shot(page, 'assembly-pointer-and-scroll');
        await page.mouse.move(20, 60);
        await to(page, '.hero', hero, 1.075, 420);
        await wait(page);
        await shot(page, 'assembly-ecosystem-transition');
      }
      if ([desktop.width, phone.width].includes(viewport.width)) {
        await to(page, '#ecosystem', '.ecosystem-stage', 0);
        await wait(page);
        await shot(page, `ecosystem-empty-${mobile ? 'mobile' : 'desktop'}`);
        await to(page, '#ecosystem', '.ecosystem-stage', .97);
        await wait(page);
        await shot(page, `ecosystem-${mobile ? 'mobile' : 'desktop'}`);
        if (mobile) await page.locator('.site-header').getByRole('button', { name: 'Menu', exact: true }).click();
        else await page.locator('.site-header').getByRole('button', { name: 'Ecosystem', exact: true }).click();
        await wait(page, 270);
        await shot(page, `navigation-${mobile ? 'mobile' : 'desktop'}`);
        for (const slug of names) {
          await open(page, '#chapter-' + slug);
          if (slug === 'work' && !mobile) {
            await to(page, story, storyStage, (await panelStop(page, 2)) * .51);
            await wait(page);
            await shot(page, 'work-to-chat-overlap');
            await to(page, story, storyStage, 0);
            await waitForPanel(page, 1);
          }
          await shot(page, `lets-${slug}-${mobile ? 'mobile' : 'desktop'}`);
          await open(page, '#demo-' + slug);
          await page.locator(`[data-story-panel]:not([inert]) #demo-${slug}`).waitFor({ state: 'visible' });
          await shot(page, `lets-${slug}-${mobile ? 'mobile' : 'desktop'}-demo`);
        }
      }
    } finally {
      await page.close();
    }
  }
}

async function trackpadSample() {
  const page = await chrome.newPage({ viewport: desktop });
  try {
    await open(page);
    const progress = [];
    for (let gesture = 0; gesture < 13; gesture += 1) {
      for (const pulse of [24, 42, 61, 56, 41, 36]) await page.mouse.wheel(0, pulse);
      await wait(page, 95);
      progress.push(await draw(page, hero, 'data-intro-progress'));
      if (progress.at(-1) >= .938) break;
    }
    return { model: 'Six desktop wheel pulses totalling 260px per trackpad-like gesture', progress };
  } finally { await page.close(); }
}

async function record(mobile) {
  const viewport = mobile ? phone : desktop;
  const label = mobile ? 'mobile' : 'desktop';
  const context = await chrome.newContext({
    viewport, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 1,
    recordVideo: { dir: root, size: viewport },
  });
  const page = await context.newPage();
  const video = page.video();
  const cdp = mobile ? await context.newCDPSession(page) : null;
  const result = { viewport, intro: [], orbit: [], platforms: [] };
  try {
    await open(page);
    await wait(page, 550);
    for (let n = 0; n < 14; n += 1) {
      if (mobile) await swipe(cdp, 214, 745, 0, -280);
      else await page.mouse.wheel(0, 275);
      await wait(page, 235);
      result.intro.push(await draw(page, hero, 'data-intro-progress'));
      if (result.intro.at(-1) >= .938) break;
    }
    await wait(page, 520);
    if (mobile) await swipe(cdp, 214, 422, 0, 275);
    else await page.mouse.wheel(0, -530);
    await wait(page, 420);
    if (mobile) await swipe(cdp, 214, 745, 0, -290);
    else await page.mouse.wheel(0, 530);
    await wait(page, 500);
    await page.getByRole('link', { name: 'Explore the Ecosystem', exact: true }).click();
    await wait(page, 570);
    for (let n = 0; n < 11; n += 1) {
      if (mobile) await swipe(cdp, 190, 718, 0, -266);
      else await page.mouse.wheel(0, 265);
      await wait(page, 190);
      result.orbit.push(await draw(page, orbit, 'data-orbit-revealed'));
      if (result.orbit.at(-1) === 8) break;
    }
    await wait(page, 430);
    await page.locator(orbit).getByRole('link', { name: /Let’s Work/ }).click();
    await wait(page, 580);
    const sequence = page.locator(story);
    const panelCount = await sequence.locator('[data-story-panel]').count();
    await waitForPanel(page, 1);
    const search = page.getByRole('searchbox', { name: 'Search example businesses' });
    await search.fill('tours');
    await wait(page, 450);
    await search.clear();
    await page.getByRole('button', { name: 'Locate Habi Home Studio' }).click();
    await search.blur();
    await wait(page, 560);
    if (mobile) await frameCard(page);
    result.platforms.push(await sequence.getAttribute('data-current-platform'));
    for (let number = 2; number <= panelCount; number += 1) {
      if (mobile) {
        const y = await sequence.locator('.story-viewport').evaluate((viewport) => {
          const { top, bottom } = viewport.getBoundingClientRect();
          return Math.round((Math.max(top, 200) + Math.min(bottom, innerHeight - 42)) / 2);
        });
        await swipe(cdp, 352, y, -308, 0);
      } else {
        await to(page, story, storyStage, await panelStop(page, number), 750);
      }
      await waitForPanel(page, number);
      const platform = await sequence.getAttribute('data-current-platform');
      if (platform !== result.platforms.at(-1)) result.platforms.push(platform);
      await wait(page, 520);
      if (number === 2) {
        const chat = page.locator('#demo-chat');
        await chat.getByRole('button', { name: 'Habi Home', exact: true }).click();
        await chat.getByRole('button', { name: 'Send sample reply' }).click();
        await wait(page, 620);
        if (mobile) await frameCard(page);
      }
    }
    await wait(page, 600);
    if (mobile) await swipe(cdp, 214, 745, 0, -390);
    else await page.mouse.wheel(0, 670);
    await wait(page, 700);
  } catch (error) {
    await context.close();
    await video.delete();
    throw error;
  }
  await context.close();
  await video.saveAs(path.join(root, `walkthrough-${label}.webm`));
  await video.delete();
  return result;
}

try {
  if (!process.argv.includes('--record')) await flowStills();
  if (!process.argv.includes('--stills')) {
    const measurements = path.join(root, 'gesture-pacing.json');
    if (process.argv.includes('--mobile')) {
      const previous = JSON.parse(await readFile(measurements, 'utf8'));
      previous.touch = await record(true);
      await writeFile(measurements, JSON.stringify(previous, null, 2) + '\n');
    } else {
      const trackpad = await trackpadSample();
      const wheel = await record(false);
      const touch = await record(true);
      await writeFile(measurements, JSON.stringify({ wheel, touch, trackpad }, null, 2) + '\n');
    }
  }
} finally {
  await chrome.close();
}
