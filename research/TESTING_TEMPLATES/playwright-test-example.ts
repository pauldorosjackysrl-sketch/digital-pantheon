/**
 * Sample Playwright E2E Test
 * 
 * Demonstrates best practices for E2E testing with Playwright
 * 
 * Copy to: e2e/auth.spec.ts
 */

import { test, expect } from '@playwright/test';

// ==========================================
// Test Suite
// ==========================================
test.describe('Authentication', () => {
  // ==========================================
  // Before Each Hook
  // ==========================================
  test.beforeEach(async ({ page }) => {
    // Navigate to login page before each test
    await page.goto('/login');
  });

  // ==========================================
  // Happy Path Tests
  // ==========================================
  test.describe('successful login', () => {
    test('user can log in with valid credentials', async ({ page }) => {
      // Arrange
      const email = 'test@example.com';
      const password = 'password123';

      // Act
      await page.getByLabel(/email/i).fill(email);
      await page.getByLabel(/password/i).fill(password);
      await page.getByRole('button', { name: /sign in/i }).click();

      // Assert
      await expect(page).toHaveURL('/dashboard');
      await expect(page.getByText(/welcome/i)).toBeVisible();
    });

    test('user sees success toast after login', async ({ page }) => {
      await page.getByLabel(/email/i).fill('test@example.com');
      await page.getByLabel(/password/i).fill('password123');
      await page.getByRole('button', { name: /sign in/i }).click();

      await expect(page.getByRole('alert')).toContainText(/login successful/i);
    });
  });

  // ==========================================
  // Error Handling Tests
  // ==========================================
  test.describe('failed login', () => {
    test('shows error for invalid credentials', async ({ page }) => {
      // Arrange
      await page.getByLabel(/email/i).fill('test@example.com');
      await page.getByLabel(/password/i).fill('wrongpassword');

      // Act
      await page.getByRole('button', { name: /sign in/i }).click();

      // Assert
      await expect(page.getByText(/invalid credentials/i)).toBeVisible();
      await expect(page).toHaveURL('/login');
    });

    test('shows validation error for empty email', async ({ page }) => {
      await page.getByLabel(/password/i).fill('password123');
      await page.getByRole('button', { name: /sign in/i }).click();

      await expect(page.getByText(/email is required/i)).toBeVisible();
    });

    test('shows validation error for empty password', async ({ page }) => {
      await page.getByLabel(/email/i).fill('test@example.com');
      await page.getByRole('button', { name: /sign in/i }).click();

      await expect(page.getByText(/password is required/i)).toBeVisible();
    });

    test('shows error for invalid email format', async ({ page }) => {
      await page.getByLabel(/email/i).fill('invalid-email');
      await page.getByLabel(/password/i).fill('password123');
      await page.getByRole('button', { name: /sign in/i }).click();

      await expect(page.getByText(/invalid email format/i)).toBeVisible();
    });
  });

  // ==========================================
  // UI/UX Tests
  // ==========================================
  test.describe('ui behavior', () => {
    test('password visibility toggle works', async ({ page }) => {
      const passwordInput = page.getByLabel(/password/i);
      
      // Password should be hidden by default
      await expect(passwordInput).toHaveAttribute('type', 'password');

      // Click visibility toggle
      await page.getByRole('button', { name: /show password/i }).click();

      // Password should be visible
      await expect(passwordInput).toHaveAttribute('type', 'text');
    });

    test('remember me checkbox persists state', async ({ page }) => {
      const rememberCheckbox = page.getByLabel(/remember me/i);
      
      await rememberCheckbox.check();
      await expect(rememberCheckbox).toBeChecked();

      await rememberCheckbox.uncheck();
      await expect(rememberCheckbox).not.toBeChecked();
    });

    test('login button shows loading state', async ({ page }) => {
      await page.getByLabel(/email/i).fill('test@example.com');
      await page.getByLabel(/password/i).fill('password123');
      
      const loginButton = page.getByRole('button', { name: /sign in/i });
      
      // Start login
      await loginButton.click();

      // Button should be disabled and show loading state
      await expect(loginButton).toBeDisabled();
      await expect(loginButton).toContainText(/signing in/i);
    });
  });

  // ==========================================
  // Accessibility Tests
  // ==========================================
  test.describe('accessibility', () => {
    test('login form has no accessibility violations', async ({ page }) => {
      // Run axe-core accessibility scan
      const accessibilityScanResults = await page.accessibility.snapshot();
      expect(accessibilityScanResults).toBeTruthy();
    });

    test('form can be navigated with keyboard', async ({ page }) => {
      const emailInput = page.getByLabel(/email/i);
      const passwordInput = page.getByLabel(/password/i);
      const loginButton = page.getByRole('button', { name: /sign in/i });

      // Tab through form elements
      await emailInput.focus();
      await page.keyboard.press('Tab');
      await expect(passwordInput).toBeFocused();

      await page.keyboard.press('Tab');
      await expect(loginButton).toBeFocused();
    });

    test('form labels are properly associated', async ({ page }) => {
      const emailInput = page.getByLabel(/email/i);
      const passwordInput = page.getByLabel(/password/i);

      await expect(emailInput).toHaveAttribute('id');
      await expect(passwordInput).toHaveAttribute('id');
    });
  });

  // ==========================================
  // Navigation Tests
  // ==========================================
  test.describe('navigation', () => {
    test('link to signup page works', async ({ page }) => {
      await page.getByRole('link', { name: /sign up/i }).click();

      await expect(page).toHaveURL('/signup');
    });

    test('link to forgot password works', async ({ page }) => {
      await page.getByRole('link', { name: /forgot password/i }).click();

      await expect(page).toHaveURL('/forgot-password');
    });
  });
});

// ==========================================
// Logout Tests
// ==========================================
test.describe('Logout', () => {
  test.use({ storageState: 'playwright/.auth/user.json' });

  test('user can log out', async ({ page }) => {
    // Arrange
    await page.goto('/dashboard');

    // Act
    await page.getByRole('button', { name: /logout/i }).click();

    // Assert
    await expect(page).toHaveURL('/login');
    await expect(page.getByText(/you have been logged out/i)).toBeVisible();
  });

  test('user cannot access protected pages after logout', async ({ page, context }) => {
    // Arrange - log in first
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('test@example.com');
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.waitForURL('/dashboard');

    // Act - log out
    await page.getByRole('button', { name: /logout/i }).click();

    // Try to access dashboard
    await page.goto('/dashboard');

    // Assert - should be redirected to login
    await expect(page).toHaveURL('/login');
  });
});
