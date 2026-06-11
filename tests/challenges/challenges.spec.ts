import { test, expect } from '@playwright/test';

test('Challenge 1: Locked out user receives error message', async ({ page }) => {
  // 1. Navigate to the landing page
  await page.goto('https://www.saucedemo.com/');

  // 2. Attempt login with the locked out credentials
  await page.getByPlaceholder('Username').fill('locked_out_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: /login/i }).click();

  // 3. Assert that the error container is visible and displays the message
  const errorContainer = page.locator('[data-test="error"]');
  await expect(errorContainer).toBeVisible();
  await expect(errorContainer).toContainText('Epic sadface: Sorry, this user has been locked out.');
});

test('Challenge 2: Sort products by price low to high', async ({ page }) => {
  // 1. Navigate to the landing page and log in 
  await page.goto('https://www.saucedemo.com/');
  await page.getByPlaceholder('Username').fill('standard_user'); 
  await page.getByPlaceholder('Password').fill('secret_sauce'); 
  await page.getByRole('button', { name: /login/i }).click();

  // 2. Interact with the sort dropdown selection menu to sort low to high 
  // Sauce Demo uses an HTML select element with data-test="product-sort-container"
  await page.locator('[data-test="product-sort-container"]').selectOption('lohi');

  // 3. Extract the price text from the very first product card displayed 
  const firstItemPriceText = await page.locator('.inventory_item_price').first().innerText();
  
  // 4. Assert that the first item price is indeed the lowest ($7.99 for the Onesie) 
  expect(firstItemPriceText).toBe('$7.99'); 
});


test('Challenge 3: Logout successfully', async ({ page }) => {
  // 1. Navigate to the landing page and log in
  await page.goto('https://www.saucedemo.com/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: /login/i }).click();

  // 2. Open the main navigation menu sidebar
  await page.getByRole('button', { name: /open menu/i }).click();

  // 3. Click the explicit logout interaction link
  await page.getByRole('link', { name: /logout/i }).click();

  // 4. Assert that the core login interface element is visible again
  await expect(page.getByPlaceholder('Username')).toBeVisible();
});