import { test, expect } from '@playwright/test';

test('Sauce Demo homepage loads', async ({ page }) => {
  // 1. Navigate to the website
  await page.goto('https://www.saucedemo.com/');

  // 2. Assert that the title contains "Swag Labs"
  await expect(page).toHaveTitle(/Swag Labs/);
});