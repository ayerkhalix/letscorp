import { expect, test } from '@playwright/test';

test('the homepage invitation leads to benefits and back to the platform story', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#founding-membership');
  const invitation = page.getByRole('region', { name: '5,000 Founding Members. One Shared Future.' });
  await expect(page.locator('#platform-stories')).toHaveAttribute('data-story-mode', 'pinned');
  await expect(invitation.getByRole('heading')).toBeInViewport();
  await expect(invitation.getByText('₱500', { exact: true })).toBeVisible();
  await invitation.getByRole('link', { name: 'Explore Membership Benefits' }).click();
  await expect(page).toHaveURL(/\/#benefits$/);
  await expect(page.getByRole('heading', { name: 'One membership. Endless possibilities.' })).toBeInViewport();
  await invitation.getByRole('link', { name: 'Become a Founding Member' }).click();
  await expect(page).toHaveURL(/\/#opportunity$/);
  await expect(page.getByRole('heading', { name: 'Your business. Our shared future.' })).toBeInViewport();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Let’s Work' }).click();
  await expect(page).toHaveURL(/\/#chapter-work$/);
  await expect(page.locator('#platform-stories')).toHaveAttribute('data-current-platform', 'work');
  await expect(page.locator('#chapter-work')).toBeFocused();
});

test('the chapter scene follows deep links and scrolls reversibly', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/membership/#opportunity');
  const journey = page.locator('.golden-journey');
  await expect(journey).toHaveAttribute('data-golden-beat', 'convergence');
  await page.getByRole('navigation', { name: 'Golden Journey chapters' }).getByRole('link', { name: 'Benefits' }).click();
  await expect(journey).toHaveAttribute('data-golden-beat', 'activation');
  await expect(journey.locator('.golden-beam')).toHaveCSS('opacity', '0');
  await page.getByRole('button', { name: 'Focus Let’s Chat' }).click();
  await expect(journey).toHaveAttribute('data-benefit-focus', 'chat');
  await expect(journey.locator('.golden-object[data-golden-object="chat"]')).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Whole ecosystem' }).click();
  await expect(journey).toHaveAttribute('data-benefit-focus', 'all');
});

test('the membership cards finish opening while the desktop chooser is in view', async ({ page }) => {
  await page.setViewportSize({ width: 1658, height: 946 });
  await page.goto('/membership/#opportunity');
  const journey = page.locator('.golden-journey');
  const picker = journey.locator('.golden-path-picker');
  const positionPicker = (fraction: number) => picker.evaluate((section, fraction) => {
    window.scrollBy({ top: section.getBoundingClientRect().top - innerHeight * fraction, behavior: 'instant' });
  }, fraction);
  const businessCard = journey.locator('.golden-path-object[data-golden-path="business"]');
  const professionalCard = journey.locator('.golden-path-object[data-golden-path="professional"]');
  await expect(journey).toHaveAttribute('data-golden-beat', 'convergence');

  await positionPicker(.57);
  await expect(journey).toHaveAttribute('data-golden-beat', 'paths');
  await expect(businessCard).toHaveCSS('opacity', '1');
  await expect(professionalCard).toHaveCSS('opacity', '1');

  await positionPicker(.67);
  await expect(journey).toHaveAttribute('data-golden-beat', 'convergence');
  await expect(professionalCard).toHaveCSS('opacity', '0');
  const professional = picker.getByRole('button', { name: 'Professional Membership' });
  await expect(professional).toBeInViewport({ ratio: 1 });
  const scroll = await page.evaluate(() => window.scrollY);
  await professional.click();
  await expect(professional).toHaveAttribute('aria-pressed', 'true');

  await expect(journey).toHaveAttribute('data-golden-beat', 'paths');
  await expect(businessCard).toHaveCSS('opacity', '1');
  await expect(professionalCard).toHaveCSS('opacity', '1');
  await expect(professionalCard).toHaveAttribute('data-selected', 'true');
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
});

test('the watermark sits behind wide copy and ends before the homepage details', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#benefits');
  const journey = page.locator('.golden-journey');
  await expect(journey).toHaveAttribute('data-golden-beat', 'activation');
  const layers = await journey.locator('.golden-layout').evaluate((layout) => {
    const story = layout.querySelector('.golden-story')!.getBoundingClientRect();
    const stage = layout.querySelector('.golden-stage')!.getBoundingClientRect();
    return { width: story.width, overlap: story.left < stage.right && stage.left < story.right };
  });
  expect(layers.width).toBeGreaterThan(900);
  expect(layers.overlap).toBe(true);

  await journey.locator('#business').evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
  await expect(journey).toHaveAttribute('data-golden-beat', 'business');
  await expect(journey.getByRole('heading', { name: 'A business comes to life.' })).toBeInViewport();
  await expect(journey.locator('.golden-stage .golden-town')).toHaveCSS('opacity', '1');
  const closingSections = [
    ['#local-roots', 'Local roots. National ambitions.'],
    ['#faq', 'Frequently asked questions.'],
    ['#interest', 'Register your interest.'],
  ];
  for (const [id, title] of closingSections) {
    const section = page.locator(id);
    await section.evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
    await expect(section.getByRole('heading', { name: title })).toBeInViewport();
    const stageEndsAboveSection = await section.evaluate((element) => {
      const stage = document.querySelector('.golden-stage')!.getBoundingClientRect();
      return stage.bottom <= element.getBoundingClientRect().top + 1;
    });
    expect(stageEndsAboveSection).toBe(true);
  }
  await expect(page.locator('#local-roots')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('#faq')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('#interest')).toHaveCSS('background-image', /radial-gradient/);
  await expect(page.getByRole('form', { name: 'Membership interest preview' })).toBeVisible();
  await expect(page).toHaveURL(/\/#benefits$/);
});

test('mobile reduced motion exposes the three chapters and the selected interest path', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#opportunity');
  const journey = page.locator('.golden-journey');
  await expect(journey).toHaveAttribute('data-golden-motion', 'static');
  await expect(journey.locator('canvas')).toHaveCount(0);
  await page.getByRole('button', { name: /Professional Membership/ }).click();
  await page.getByRole('link', { name: 'Preview professional membership' }).click();
  await expect(page).toHaveURL(/\/#interest$/);
  await expect(page.getByRole('radio', { name: 'Professional Membership' })).toBeChecked();
});

test('the two interest paths keep form details in the browser', async ({ page }) => {
  await page.goto('/membership/#interest');
  const form = page.getByRole('form', { name: 'Membership interest preview' });
  await expect(form.getByRole('radio', { name: 'Business Membership' })).toBeChecked();
  await expect(form.getByLabel('Business name', { exact: true })).toBeVisible();
  await form.getByRole('radio', { name: 'Professional Membership' }).check();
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
  await expect(page).toHaveURL(/\/membership\/#interest$/);
  expect(submissions).toEqual([]);
});

test('the sample journey distinguishes creative fees and founding promotion', async ({ page }) => {
  await page.goto('/membership/');
  const journey = page.getByRole('group', { name: 'Business journey steps' });
  await expect(journey.getByRole('button', { name: 'Join', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const create = journey.getByRole('button', { name: 'Create', exact: true });
  await create.press('Enter');
  await expect(create).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status').filter({ hasText: 'Paid creative production' })).toContainText('separate');
  await journey.getByRole('button', { name: 'Promote', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'complimentary' })).toContainText('first month');
});
