import { test, expect } from '@playwright/test';

test('signup with a category preference defaults the feed, then save/unsave round-trips', async ({ page }) => {
  const uniqueEmail = `e2e-prefs-${test.info().workerIndex}-${Date.now()}@example.com`;
  const password = 'S0meStrongPass!';

  await page.goto('/signup');
  await page.getByLabel('Full Name').fill('Prefs Test User');
  await page.getByLabel('Email Address').fill(uniqueEmail);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByLabel('Confirm Password').fill(password);
  await page.getByRole('button', { name: 'World' }).click();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/dashboard/);

  // The World nav link should be active by default (preferred category).
  // { exact: true } avoids matching an article title like "World Cup: ..."
  // that also renders as an (unrelated) role="button" element.
  await expect(page.getByRole('link', { name: 'World', exact: true })).toHaveAttribute('data-active', 'true');
  // Scoped to this one card rather than a bare role/name lookup - the World
  // feed is real scraped data alongside the seeded fixture, so "Save
  // article" isn't unique on the page.
  const fixtureArticle = page.getByRole('article').filter({ hasText: 'World News Article' });
  await expect(fixtureArticle).toBeVisible();

  // Save it.
  await fixtureArticle.getByRole('button', { name: 'Save article' }).click();
  await expect(fixtureArticle.getByRole('button', { name: 'Remove from saved' })).toBeVisible();

  // Switch to the Saved view and confirm it's there.
  await page.getByRole('link', { name: 'Saved', exact: true }).click();
  await expect(page.getByText('World News Article')).toBeVisible();

  // Unsave from the Saved view - it should disappear.
  await page.getByRole('button', { name: 'Remove from saved' }).click();
  await expect(page.getByText('No saved articles yet')).toBeVisible();
});
