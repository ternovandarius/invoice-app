import { expect, test, type Page } from '@playwright/test'

const DEMO = { email: 'demo@example.com', password: 'password123' }

async function logIn(page: Page) {
  await page.goto('/login')
  await page.getByLabel('Email').fill(DEMO.email)
  await page.getByLabel('Password').fill(DEMO.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page).toHaveURL(/\/invoices$/)
}

test('logs in and shows the invoice list', async ({ page }) => {
  await logIn(page)

  await expect(page.getByRole('heading', { name: 'Invoices' })).toBeVisible()
  const rows = page.getByTestId('invoice-row')
  await expect(rows.first()).toBeVisible()
  expect(await rows.count()).toBeGreaterThan(0)
})

test('opens an invoice in a modal', async ({ page }) => {
  await logIn(page)

  const firstRow = page.getByTestId('invoice-row').first()
  const vendor = await firstRow.locator('td').nth(1).innerText()
  await firstRow.click()

  const modal = page.getByRole('dialog')
  await expect(modal).toBeVisible()
  await expect(modal.getByRole('heading', { name: vendor })).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(modal).toBeHidden()
})

test('sends you to the login page when not signed in', async ({ page }) => {
  await page.goto('/invoices')
  await expect(page).toHaveURL(/\/login$/)
})

test('searches invoices by payee', async ({ page }) => {
  await logIn(page)

  await page.getByRole('searchbox', { name: /search invoices/i }).fill('vendor5')

  const payees = page.getByTestId('invoice-row').locator('td:nth-child(2)')
  
  await expect
    .poll(async () => [...new Set(await payees.allInnerTexts())])
    .toEqual(['Vendor5'])
})