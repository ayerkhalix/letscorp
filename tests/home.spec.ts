import AxeBuilder from '@axe-core/playwright';
import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { storyStop } from '../lib/sequence-timing';

const origin = 'http://127.0.0.1:3118/';
const names = ['work', 'chat', 'see', 'create', 'explore', 'share', 'eat', 'tagay'];

async function pin(page: Page, section: string, stage: string, progress: number) {
  await page.evaluate(({ section, stage, progress }) => {
    const root = document.querySelector<HTMLElement>(section)!;
    const sticky = root.querySelector<HTMLElement>(stage)!;
    const inset = parseFloat(getComputedStyle(sticky).top) || 0;
    window.scrollTo({
      top: Math.round(scrollY + root.getBoundingClientRect().top - inset + (root.offsetHeight - sticky.offsetHeight) * progress),
      behavior: 'instant',
    });
  }, { section, stage, progress });
}

async function swipe(cdp: CDPSession, x: number, y: number, dx: number, dy: number) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let step = 1; step <= 13; step += 1) {
    await new Promise((resolve) => setTimeout(resolve, 15));
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x + dx * step / 13, y: y + dy * step / 13 }],
    });
  }
  await new Promise((resolve) => setTimeout(resolve, 100));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

for (const width of [1920, 1440, 1280, 768, 390, 360]) {
  test(`first frame, final hero and eight chapters at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width > 800 ? 900 : 844 });
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Let’s start with a simple scroll' })).toBeVisible();
    await expect(page.locator('.hero h1')).toBeHidden();
    await expect(page.locator('.site-header')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await pin(page, '.hero', '.hero-studio', .97);
    await expect(page.locator('.hero h1')).toBeVisible();
    await expect(page.locator('.site-header')).toBeVisible();
    await expect(page.locator('[data-story-panel]')).toHaveCount(8);
    await expect(page.locator('.story-panel [id^="demo-"]')).toHaveCount(8);
    await expect(page.locator('.story-track')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('eleven or twelve desktop wheel gestures bring the hero in and scroll reverses it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('[data-assembly-stage]')).toHaveAttribute('data-render', 'live', { timeout: 20000 });
  const progress = () => page.locator('.hero-studio').evaluate((el) => Number(el.dataset.introProgress));
  let prior = await progress();
  expect(prior).toBe(0);
  let gestures = 0;
  while (prior < .938 && gestures < 12) {
    await page.mouse.wheel(0, 275);
    await expect.poll(progress).toBeGreaterThan(prior);
    prior = await progress();
    gestures += 1;
  }
  expect(gestures).toBeGreaterThanOrEqual(10);
  expect(prior).toBeGreaterThanOrEqual(.938);
  await expect(page.locator('.hero .action--gold')).toBeVisible();
  await page.mouse.wheel(0, -550);
  await expect.poll(progress).toBeLessThan(.86);
  await expect(page.locator('.site-header')).toBeHidden();
});

test('the ecosystem moves clockwise from zero to eight and reverses', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#ecosystem');
  const orbit = page.locator('.orbit');
  const available = orbit.locator('[data-orbit-node]:not([inert])');
  await expect(orbit).toHaveAttribute('data-orbit-revealed', '0');
  await expect(available).toHaveCount(0);
  for (let count = 1; count <= names.length; count += 1) {
    await pin(page, '#ecosystem', '.ecosystem-stage', (count + .07) / 8.64);
    await expect(orbit).toHaveAttribute('data-orbit-revealed', String(count));
    expect(await available.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-platform'))))
      .toEqual(names.slice(0, count));
  }
  await orbit.getByRole('button', { name: /Let’s Eat/ }).click();
  await expect(page.getByRole('link', { name: 'See the Let’s Eat concept' })).toBeVisible();
  await pin(page, '#ecosystem', '.ecosystem-stage', 6.07 / 8.64);
  await expect(orbit).toHaveAttribute('data-orbit-revealed', '6');
  await expect(page.getByRole('link', { name: 'See the Let’s Eat concept' })).toHaveCount(0);
});

test('one desktop track crosses the Work and Chat boundary in both directions', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#chapter-work');
  const story = page.locator('#platform-stories');
  const last = await story.locator('[data-story-panel]').count() - 1;
  await expect(story).toHaveAttribute('data-story-mode', 'pinned');
  await expect(story).toHaveAttribute('data-active-panel', '1');
  const depth = await story.evaluate((root) => {
    const front = root.querySelector<HTMLElement>('#chapter-work')!;
    const next = root.querySelector<HTMLElement>('#chapter-chat')!;
    const frontFace = front.querySelector<HTMLElement>('.story-panel')!;
    const nextFace = next.querySelector<HTMLElement>('.story-panel')!;
    return {
      overlaps: frontFace.getBoundingClientRect().right > nextFace.getBoundingClientRect().left,
      inFront: Number(getComputedStyle(front).zIndex) > Number(getComputedStyle(next).zIndex),
      tilted: Math.abs(new DOMMatrix(getComputedStyle(nextFace).transform).m13) > .1,
    };
  });
  expect(depth).toEqual({ overlaps: true, inFront: true, tilted: true });
  await pin(page, '#platform-stories', '.story-sticky', storyStop(1, last));
  await expect(story).toHaveAttribute('data-active-panel', '2');
  await expect(story).toHaveAttribute('data-current-platform', 'chat');
  await pin(page, '#platform-stories', '.story-sticky', 0);
  await expect(story).toHaveAttribute('data-active-panel', '1');
  await expect(story).toHaveAttribute('data-current-platform', 'work');
  const next = story.getByRole('button', { name: 'Next panel' });
  await page.locator('#chapter-work').getByRole('link', { name: 'Try the directory' }).click();
  await expect(page).toHaveURL(/#demo-work$/);
  await expect(page.locator('#demo-work')).toBeFocused();
  const input = page.getByRole('searchbox', { name: 'Search example businesses' });
  await input.fill('tours');
  await expect(page.getByRole('button', { name: 'Locate Island Field Guides' })).toHaveAttribute('aria-pressed', 'true');
  await input.fill('zebra');
  await expect(page.getByText('No sample businesses match your search.')).toBeVisible();
  await input.clear();
  await page.getByRole('button', { name: 'Locate Habi Home Studio' }).click();
  await expect(page.locator('#demo-work .directory-profile')).toContainText('Habi Home Studio');

  await page.getByRole('navigation', { name: 'Jump to a platform' }).getByRole('link', { name: 'Chat', exact: true }).click();
  await expect(page).toHaveURL(/#chapter-chat$/);
  await expect(story).toHaveAttribute('data-active-panel', '2');
  const chat = page.locator('#demo-chat');
  await chat.getByRole('button', { name: 'Habi Home', exact: true }).click();
  await chat.getByRole('button', { name: 'Send sample reply' }).click();
  await expect(chat.getByText('I can send a few examples from past shoots, too.')).toBeVisible();
  await next.press('ArrowRight');
  await expect(story).toHaveAttribute('data-current-platform', 'see');
  await next.press('End');
  await expect(story).toHaveAttribute('data-current-platform', 'tagay');
  await next.press('Home');
  await expect(story).toHaveAttribute('data-current-platform', 'work');
  await expect(story.locator('.story-track')).toHaveCount(1);
});

test('touch swipes cross from the Work demo into Chat without leaving the track', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await page.goto(origin + '#demo-work');
  const story = page.locator('#platform-stories');
  await expect(story).toHaveAttribute('data-story-mode', 'touch');
  await expect(story).toHaveAttribute('data-active-panel', '1');
  const box = await story.locator('.story-viewport').boundingBox();
  if (!box) throw new Error('Story viewport is missing');
  const y = Math.round(box.y + 210);
  await swipe(cdp, 352, y, -310, 0);
  await expect(story).toHaveAttribute('data-active-panel', '2');
  await swipe(cdp, 48, y, 306, 0);
  await expect(story).toHaveAttribute('data-active-panel', '1');
  const before = await page.evaluate(() => scrollY);
  await swipe(cdp, 180, 724, 0, -314);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 190);
  await page.goto(origin + '#demo-chat');
  await expect(story).toHaveAttribute('data-active-panel', '2');
  await expect(page.getByRole('button', { name: 'Send sample reply' })).toBeInViewport();
  await context.close();
});

test('the mouse wheel advances the story in a narrow desktop preview', async ({ page }) => {
  await page.setViewportSize({ width: 618, height: 1200 });
  await page.goto('/#demo-work');
  const story = page.locator('#platform-stories');
  await expect(story).toHaveAttribute('data-story-mode', 'pinned');
  await expect(story).toHaveAttribute('data-active-panel', '1');
  const distance = await story.evaluate((section) => {
    const stage = section.querySelector<HTMLElement>('.story-sticky')!;
    const panels = section.querySelectorAll<HTMLElement>('[data-story-panel]');
    const change = Number(panels[1].dataset.scrollStop) - Number(panels[0].dataset.scrollStop);
    return Math.round(change * ((section as HTMLElement).offsetHeight - stage.offsetHeight));
  });
  await page.mouse.move(545, 510);
  await page.mouse.wheel(0, distance);
  await expect(story).toHaveAttribute('data-current-platform', 'chat');
  await page.mouse.wheel(0, -distance);
  await expect(story).toHaveAttribute('data-active-panel', '1');
  await page.setViewportSize({ width: 618, height: 800 });
  await expect(story).toHaveAttribute('data-story-mode', 'stacked');
  await expect(page.locator('#demo-work')).toBeInViewport();
});

test('the keyboard skip and membership link remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to ecosystem' });
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page.locator('#ecosystem')).toBeFocused();
  await expect(page.locator('.orbit')).toHaveAttribute('data-orbit-revealed', '0');
  await page.locator('.site-header').getByRole('link', { name: 'Become a Founding Member' }).click();
  await expect(page).toHaveURL(/\/#opportunity$/);
  await expect(page.getByRole('heading', { name: 'Your business. Our shared future.' })).toBeVisible();
  await expect(page.locator('.site-header')).toBeVisible();
});

test('reduced motion exposes all chapters and the six additional interactive demos', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.hero h1')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('.orbit')).toHaveAttribute('data-orbit-revealed', '8');
  await expect(page.locator('#platform-stories')).toHaveAttribute('data-story-mode', 'stacked');
  for (const slug of names) await expect(page.locator('#chapter-' + slug)).toBeVisible();

  const choices = [
    ['see', 'Local feed', 'Around Palawan'],
    ['create', 'Menu', 'Vanilla oat latte'],
    ['explore', 'Puerto Princesa', 'Viet Ville'],
    ['share', 'Show the referral path', 'One business referral and one invitation.'],
    ['eat', 'Add Iced pandan latte', '2 kitchens'],
    ['tagay', 'Beverage hub', 'Proposed first phase'],
  ];
  for (const [slug, button, result] of choices) {
    const demo = page.locator('#demo-' + slug);
    await demo.getByRole('button', { name: button, exact: true }).click();
    await expect(demo.getByText(result, { exact: true })).toBeVisible();
  }
});

test('WebGL fallback uses the supplied logo and preserves the same scroll sequence', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (kind: string, ...options: unknown[]) {
        if (kind.includes('webgl')) return null;
        return Reflect.apply(original, this, [kind, ...options]);
      },
    });
  });
  await page.goto('/');
  await expect(page.locator('.intro-cue')).toBeVisible();
  await expect(page.locator('[data-assembly-stage]')).toHaveAttribute('data-render', 'poster');
  await pin(page, '.hero', '.hero-studio', .97);
  await expect(page.locator('.scene-poster-final')).toHaveCSS('opacity', '1');
  await page.getByRole('link', { name: 'Explore the Ecosystem', exact: true }).click();
  await expect(page).toHaveURL(/#ecosystem$/);
});

for (const width of [1440, 390]) {
  test(`automated accessibility checks at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(scan.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) }))).toEqual([]);
  });
}
