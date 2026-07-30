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

  // The World filter chip should be active by default (preferred category).
  await expect(page.getByRole('button', { name: 'World' })).toHaveClass(/bg-accent/);
  await expect(page.getByText('World News Article')).toBeVisible();

  // Save it.
  await page.getByRole('button', { name: 'Save article' }).click();
  await expect(page.getByRole('button', { name: 'Remove from saved' })).toBeVisible();

  // Switch to the Saved view and confirm it's there.
  await page.getByRole('button', { name: 'Saved', exact: true }).click();
  await expect(page.getByText('World News Article')).toBeVisible();

  // Unsave from the Saved view - it should disappear.
  await page.getByRole('button', { name: 'Remove from saved' }).click();
  await expect(page.getByText('No newsletters yet')).toBeVisible();
});
