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
  await dialog.getByRole('link', { name: 'Preview professional membership' }).click();
  await expect(page).toHaveURL(/\/#interest$/);
  await expect(dialog.getByRole('radio', { name: 'Professional Membership' })).toBeChecked();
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

test('the finale opens Local roots and FAQ on their own static panels', async ({ page }) => {
  await page.goto('/membership/#founding-offer');
  const journey = page.locator('.golden-journey');
  await expect(journey).toHaveAttribute('data-golden-beat', 'finale');
  const dialog = page.getByRole('dialog');
  const roots = journey.getByRole('link', { name: 'Local roots' });
  await roots.click();
  await expect(page).toHaveURL(/\/#local-roots$/);
  await expect(dialog.getByRole('heading', { name: 'Local roots. National ambitions.' })).toBeVisible();
  await expect(dialog.locator('.membership-audience')).toHaveCSS('background-color', 'rgb(247, 246, 242)');
  await dialog.getByRole('button', { name: 'Close details' }).click();
  await expect(roots).toBeFocused();
  await journey.getByRole('link', { name: 'FAQ', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: 'Frequently asked questions.' })).toBeVisible();
  const item = dialog.locator('details').first();
  await item.locator('summary').click();
  await expect(item.locator('p')).toBeVisible();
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
  await expect(dialog.getByRole('radio', { name: 'Professional Membership' })).toBeChecked();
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

test('the info drawer slides in and dismissing it releases the artwork highlight', async ({ page }) => {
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
  await expect(dialog).toHaveCSS('animation-name', 'golden-panel-in');
});
