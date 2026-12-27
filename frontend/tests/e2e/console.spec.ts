import { test, expect } from '@playwright/test';

test('no console or page errors on main pages', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  for (const path of ['/', '/history', '/settings', '/about']) {
    await page.goto(`http://localhost:5173${path}`);
  }
  expect(errors).toEqual([]);
});
