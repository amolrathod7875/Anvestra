import { test, expect } from '@playwright/test';

test('homepage renders hero and composer', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /What will you discover today\?/i })).toBeVisible();
  await expect(page.getByLabel('Research question')).toBeVisible();
  await expect(page.getByText('Knowledge, backed by evidence.')).toBeVisible();
});

test('desktop sidebar is visible within the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const sidebar = page.locator('aside').first();
  await expect(sidebar).toBeVisible();
  const box = await sidebar.boundingBox();
  expect(box?.x).toBeGreaterThanOrEqual(0);
  expect(box?.width).toBeGreaterThanOrEqual(240);
  expect(box?.width).toBeLessThanOrEqual(260);
});

test('submitting a question navigates to the research conversation and renders the result', async ({ page }) => {
  await page.goto('/');
  const textarea = page.getByLabel('Research question');
  await textarea.fill('Explain how Reciprocal Rank Fusion works');
  await page.getByRole('button', { name: 'Submit research' }).click();
  await expect(page).toHaveURL(/\/research\/conv-/);
  await expect(page.getByRole('heading', { name: 'How Reciprocal Rank Fusion works' })).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('Evidence review passed.')).toBeVisible();
});

test('mobile navigation opens drawer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('button', { name: 'Close menu' })).toBeVisible();
});
