import { test, expect } from '@playwright/test'

test.describe('Home Page', () => {
  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveURL(/\/auth\/login/)
  })

  test('login page should load', async ({ page }) => {
    await page.goto('/auth/login')

    await expect(page.locator('text=Sign in')).toBeVisible()
  })
})
