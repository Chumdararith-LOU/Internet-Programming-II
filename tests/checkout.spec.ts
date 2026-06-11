import { test, expect } from '@playwright/test';

test('complete checkout successfully', async ({ page }) => {
  // 1. Log in and add the first product to the cart
  await page.goto('https://www.saucedemo.com/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: /login/i }).click();
  
  await page.getByRole('button', { name: /add to cart/i }).first().click();
  
  // 2. Navigate to the cart and click checkout
  await page.locator('.shopping_cart_link').click();
  await page.getByRole('button', { name: /checkout/i }).click();

  // 3. Fill out the shipping form information
  await page.getByPlaceholder('First Name').fill('John');
  await page.getByPlaceholder('Last Name').fill('Doe');
  await page.getByPlaceholder('Zip/Postal Code').fill('12345');
  await page.getByRole('button', { name: /continue/i }).click();

  // 4. Finish the order and verify the completion message
  await page.getByRole('button', { name: /finish/i }).click();
  await expect(page.getByText('Thank you for your order!')).toBeVisible();
});

test('checkout fails if info missing', async ({ page }) => {
  // 1. Log in and add a product to the cart
  await page.goto('https://www.saucedemo.com/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: /login/i }).click();

  await page.getByRole('button', { name: /add to cart/i }).first().click();
  await page.locator('.shopping_cart_link').click();

  // 2. Go to checkout page
  await page.getByRole('button', { name: /checkout/i }).click();

  // 3. Intentionally skip filling the fields and click continue
  await page.getByRole('button', { name: /continue/i }).click();

  // 4. Assert that the validation error container is visible
  await expect(page.locator('[data-test="error"]')).toBeVisible();
});