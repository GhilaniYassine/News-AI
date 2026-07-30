import { test, expect } from '@playwright/test';

test('signup redirects to dashboard, logout/login round-trips, chat responds', async ({ page }) => {
  const uniqueEmail = `e2e-${test.info().workerIndex}-${Date.now()}@example.com`;
  const password = 'S0meStrongPass!';

  await page.goto('/signup');
  await page.getByLabel('Full Name').fill('E2E Test User');
  await page.getByLabel('Email Address').fill(uniqueEmail);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByLabel('Confirm Password').fill(password);
  await page.getByRole('button', { name: 'Tech' }).click();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/dashboard/);
  // The heading reflects the active category filter, which defaults to the
  // signup topic picked above ("Tech").
  await expect(page.getByRole('heading', { name: 'Tech News' })).toBeVisible();

  await page.getByRole('button', { name: 'Sign Out' }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel('Email').fill(uniqueEmail);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/\/dashboard/);

  // Two identically-labeled "Press to Chat" CTAs exist (top bar + the
  // AISidePanel shown when chat is closed) - the top bar one is the
  // persistent toggle.
  await page.getByRole('button', { name: 'Press to Chat' }).first().click();
  // Both the desktop panel and the (CSS-hidden on desktop) mobile overlay
  // render a ChatPanel instance; scope to the visible one.
  const chatInput = page.getByPlaceholder('Ask about news, topics, or summaries...').first();
  await expect(chatInput).toBeVisible();
  await chatInput.fill('hello');
  await page.getByRole('button', { name: 'Send message' }).first().click();

  await expect(page.getByText(/Tech, Finance, World/)).toBeVisible({ timeout: 10_000 });
});
