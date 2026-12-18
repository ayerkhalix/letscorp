import { expect, test } from '@playwright/test';

test('homepage artwork opens the founding offer and leads to the ecosystem scene', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#founding-membership');
  const offer = page.getByRole('button', { name: 'Open founding offer', exact: true });
  const heading = page.getByRole('heading', { name: '5,000 Founding Members. One Shared Future.' });
  await expect(page.locator('#platform-stories')).toHaveAttribute('data-story-mode', 'pinned');
  await expect(heading).toHaveCount(0);
  await expect(offer).toBeInViewport();
  await offer.click();
  const dialog = page.getByRole('dialog');
  await expect(heading).toBeVisible();
  await expect(dialog.getByText('₱500', { exact: true })).toBeVisible();
  await dialog.getByRole('link', { name: 'Explore Membership Benefits' }).click();
  await expect(page).toHaveURL(/\/#benefits$/);
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: 'Open membership benefits' }).click();
  await expect(dialog.getByRole('heading', { name: 'One membership. Endless possibilities.' })).toBeVisible();
  await dialog.getByRole('link', { name: 'Open Let’s Work platform preview' }).click();
  await expect(page).toHaveURL(/\/#chapter-work$/);
  await expect(page.locator('#platform-stories')).toHaveAttribute('data-current-platform', 'work');
  await expect(page.locator('#chapter-work')).toBeFocused();
});

test('a chapter link and its artwork open the relevant details and return focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/membership/#opportunity');
  const journey = page.locator('.golden-journey');
  await expect(journey).toHaveAttribute('data-golden-beat', 'convergence');
  const opportunity = journey.getByRole('button', { name: 'Open founding opportunity' });
  await opportunity.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Your business. Our shared future.' })).toBeFocused();
  const scroll = await page.evaluate(() => scrollY);
  await page.keyboard.press('Escape');
  await expect(opportunity).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(scroll);

  await journey.getByRole('navigation', { name: 'Golden Journey chapters' }).getByRole('link', { name: 'Benefits' }).click();
  await expect(journey).toHaveAttribute('data-golden-beat', 'orbit');
  await journey.getByRole('button', { name: 'Open Let’s Chat benefit' }).click();
  await expect(dialog.getByRole('heading', { name: 'Stay connected' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Get discovered' })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'All membership benefits' }).click();
  await expect(dialog.getByRole('heading', { name: 'Get discovered' })).toBeVisible();
});

test('the desktop path cards settle and open the selected path at the same scroll position', async ({ page }) => {
  await page.setViewportSize({ width: 1658, height: 946 });
  await page.goto('/membership/#opportunity');
  const journey = page.locator('.golden-journey');
  await expect(journey).toHaveAttribute('data-golden-beat', 'convergence');
  await page.locator('#membership-paths').evaluate((cue) => cue.scrollIntoView({ behavior: 'instant' }));
  await expect(journey).toHaveAttribute('data-golden-beat', 'paths');
  const professionalCard = journey.locator('.golden-path-object[data-golden-path="professional"]');
  const businessCard = journey.locator('.golden-path-object[data-golden-path="business"]');
  await expect(professionalCard).toHaveCSS('opacity', '1');
  await expect(businessCard).toHaveCSS('opacity', '1');
  const professional = professionalCard.getByRole('button', { name: 'Professional Membership' });
  await expect(professional).toBeInViewport({ ratio: 1 });
  const scroll = await page.evaluate(() => scrollY);
  await professional.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Choose your membership.' })).toBeVisible();
  await expect(professionalCard).toHaveAttribute('data-selected', 'true');
  await dialog.getByRole('button', { name: 'Close details' }).click();
  await expect(professional).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
  await expect(journey).toHaveAttribute('data-golden-beat', 'paths');

  await page.setViewportSize({ width: 1800, height: 984 });
  await expect(professional).toBeInViewport({ ratio: 1 });
  await expect(journey).toHaveAttribute('data-golden-beat', 'paths');

  await page.locator('#opportunity').evaluate((cue) => cue.scrollIntoView({ behavior: 'instant' }));
  await expect(journey).toHaveAttribute('data-golden-beat', 'convergence');
  await expect(professionalCard).toHaveCSS('opacity', '0');
});

test('the finale flows into three independent chapters with keyboard-accessible questions', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1100 });
  await page.goto('/membership/#founding-offer');
  const journey = page.locator('.golden-journey');
  await expect(journey).toHaveAttribute('data-golden-beat', 'finale');
  await journey.getByRole('link', { name: 'Local roots', exact: true }).click();
  await expect(page).toHaveURL(/#local-roots$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('#audience-title')).toBeInViewport();
  await expect(page.locator('.atlas-routes path').last()).toHaveCSS('stroke-dashoffset', '0px');
  const chapters = page.locator('.membership-chapters > section');
  expect(await chapters.evaluateAll(nodes => nodes.map(node => node.id))).toEqual(['local-roots', 'faq', 'interest']);
  await page.mouse.wheel(0, 1050);
  await expect(page.locator('#faq-title')).toBeInViewport();
  const first = page.getByRole('button', { name: 'What is Founding 5,000?' });
  await first.press('Enter');
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#answer-0')).toHaveCSS('opacity', '1');
  await first.press('Space');
  await expect(first).toHaveAttribute('aria-expanded', 'false');
  await page.mouse.wheel(0, 1210);
  await expect(page.locator('#interest-title')).toBeInViewport();
  await expect(page.locator('.community-art')).toHaveAttribute('data-drawn', '');
  await expect(page.getByRole('form')).toHaveCSS('opacity', '1');
});

test('mobile reduced motion keeps the homepage artwork and membership flow interactive', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#membership-paths');
  const journey = page.locator('.golden-journey');
  await expect(journey).toHaveAttribute('data-golden-motion', 'static');
  await expect(journey.locator('canvas')).toHaveCount(0);
  await journey.locator('.golden-path-object[data-golden-path="professional"]').getByRole('button').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveCSS('animation-name', 'none');
  await dialog.getByRole('link', { name: 'Preview professional membership' }).click();
  await expect(page).toHaveURL(/\/#interest$/);
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('#interest-title')).toBeFocused();
  await expect(page.getByRole('radio', { name: 'Professional Membership' })).toBeChecked();
  await expect(page.locator('.community-art')).not.toHaveAttribute('data-drawn');
});

test('a direct interest link opens the browser-only form', async ({ page }) => {
  await page.goto('/membership/?path=professional#interest');
  const form = page.getByRole('form', { name: 'Membership interest preview' });
  await expect(form.getByRole('radio', { name: 'Professional Membership' })).toBeChecked();
  await form.getByLabel('Professional name', { exact: true }).fill('Avery Reyes');
  await form.getByLabel('City or municipality').fill('Puerto Princesa');
  const preview = form.getByRole('button', { name: 'Preview membership interest' });
  await preview.click();
  await expect(form.getByLabel('Email address')).toBeFocused();
  await form.getByLabel('Email address').fill('avery@example.com');

  const submissions: string[] = [];
  page.on('request', (request) => {
    if (request.isNavigationRequest() || request.method() !== 'GET' || request.url().includes('avery')) {
      submissions.push(request.url());
    }
  });
  await preview.click();
  await expect(form.getByRole('status')).toContainText('Your details stayed in this browser');
  await expect(form.getByRole('status')).toContainText('no membership was purchased');
  await expect(page).toHaveURL(/\/membership\/\?path=professional#interest$/);
  expect(submissions).toEqual([]);
});

test('the storefront opens the interactive business story', async ({ page }) => {
  await page.goto('/membership/#business');
  const storefront = page.locator('.golden-town').getByRole('button', { name: 'Open business story' });
  await storefront.click();
  const dialog = page.getByRole('dialog');
  const journey = dialog.getByRole('group', { name: 'Business journey steps' });
  await expect(journey.getByRole('button', { name: 'Join', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const create = journey.getByRole('button', { name: 'Create', exact: true });
  await create.press('Enter');
  await expect(create).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.getByRole('status').filter({ hasText: 'Paid creative production' })).toContainText('separate');
  await journey.getByRole('button', { name: 'Promote', exact: true }).click();
  await expect(dialog.getByRole('status').filter({ hasText: 'complimentary' })).toContainText('first month');
});

test('a milestone flips into the center and returns without leaving a highlight', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/membership/#business');
  const chat = page.locator('.golden-object[data-golden-object="chat"]');
  const hotspot = chat.getByRole('button');
  await hotspot.hover();
  await expect(chat.locator('.golden-object-focus')).not.toHaveCSS('filter', 'none');
  await hotspot.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Stay connected' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Close details' }).click();
  await expect(hotspot).toBeFocused();
  await expect(chat.locator('.golden-object-focus')).toHaveCSS('filter', 'none');
  await hotspot.click();
  const flip = page.locator('.golden-flip');
  const frames = await flip.evaluate(element => (element.getAnimations()[0].effect as KeyframeEffect).getKeyframes().map(frame => frame.transform));
  expect(frames[0]).toContain('rotateY(180deg)');
  expect(frames.at(-1)).toContain('rotateY(0deg)');
  await expect(flip).toHaveCSS('transform', 'none');
  const center = await flip.boundingBox();
  expect(center!.x + center!.width / 2).toBeCloseTo(720, 0);
  expect(center!.y + center!.height / 2).toBeCloseTo(450, 0);
  const y = await page.evaluate(() => scrollY);
  await page.setViewportSize({ width: 1024, height: 820 });
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveAttribute('data-closing', '');
  await expect(hotspot).toBeFocused();
  await expect(chat.locator('.golden-object-focus')).toHaveCSS('filter', 'none');
  expect(await page.evaluate(() => scrollY)).toBe(y);
});
