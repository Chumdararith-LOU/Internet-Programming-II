import { test, expect } from '@playwright/test';

test('add product to cart', async ({ page }) => {
  // 1. Navigate and log in
  await page.goto('https://www.saucedemo.com/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: /login/i }).click();

  // 2. Click the "Add to Cart" button for the first product
  await page.getByRole('button', { name: /add to cart/i }).first().click();

  // 3. Verify the cart badge updates to '1'
  const cartBadge = page.locator('.shopping_cart_badge');
  await expect(cartBadge).toHaveText('1');
});


test('view cart page', async ({ page }) => {
  // 1. Navigate and log in
  await page.goto('https://www.saucedemo.com/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: /login/i }).click();

  // 2. Add an item and click the cart icon link
  await page.getByRole('button', { name: /add to cart/i }).first().click();
  await page.locator('.shopping_cart_link').click();

  // 3. Verify the URL changed and "Your Cart" header is present
  await expect(page).toHaveURL(/cart.html/);
  await expect(page.getByText('Your Cart')).toBeVisible();
});


test('remove item from cart', async ({ page }) => {
  // 1. Navigate and log in
  await page.goto('https://www.saucedemo.com/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: /login/i }).click();

  // 2. Add an item, go to cart, and click remove
  await page.getByRole('button', { name: /add to cart/i }).first().click();
  await page.locator('.shopping_cart_link').click();
  await page.getByRole('button', { name: /remove/i }).click();

  // 3. Assert that the shopping cart badge element is no longer present
  await expect(page.locator('.shopping_cart_badge')).toHaveCount(0);
});