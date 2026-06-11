import { test, expect } from '@playwright/test';

test('login with valid credentials', async ({ page }) => {
  // 1. Navigate to the landing page
  await page.goto('https://www.saucedemo.com/');

  // 2. Fill out the login form using locators
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  
  // 3. Click the login button
  await page.getByRole('button', { name: /login/i }).click();

  // 4. Verify successful redirection and page content
  await expect(page).toHaveURL(/inventory.html/);
  await expect(page.getByText('Products')).toBeVisible();
});

test('login fails with wrong password', async ({ page }) => {
  // 1. Navigate to the landing page
  await page.goto('https://www.saucedemo.com/'); 

  // 2. Fill out the login form with an invalid password
  await page.getByPlaceholder('Username').fill('standard_user'); 
  await page.getByPlaceholder('Password').fill('wrong_password'); 
  
  // 3. Click the login button
  await page.getByRole('button', { name: /login/i }).click(); 

  // 4. Assert that the specific error message is visible to the user
  await expect(page.locator('[data-test="error"]')) 
    .toContainText('Username and password do not match'); 
});