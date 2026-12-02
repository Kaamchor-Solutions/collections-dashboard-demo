import { expect, test } from '@playwright/test'

test('leadership can follow the queue to Zenith invoice evidence and back', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Good evening, Shekhar.' })).toBeVisible()
  await page.getByRole('link', { name: 'Attention queue', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'What needs attention now' })).toBeVisible()
  await page.getByRole('link', { name: /Zenith Consumer Ltd\./ }).first().click()
  await expect(page.getByRole('heading', { name: 'Zenith Consumer Ltd.', exact: true }).first()).toBeVisible()
  await expect(page.getByText('Accountability timeline')).toBeVisible()
  await page.getByRole('link', { name: 'ZNL/26-041', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'ZNL/26-041' })).toBeVisible()
  await expect(page.getByAltText('Fictional scan of invoice ZNL/26-041')).toBeVisible()
  await page.getByRole('link', { name: '← Back to client' }).click()
  await expect(page.getByRole('heading', { name: 'Zenith Consumer Ltd.', exact: true }).first()).toBeVisible()
})

test('branch perspective does not reveal a foreign client', async ({ page }) => {
  await page.goto('./#/queue')
  await page.getByRole('link', { name: /Bharat Mobility Group/ }).click()
  await page.getByRole('combobox', { name: 'Preview as' }).selectOption('branch')
  await expect(page.getByText('This record is not available in this perspective.')).toBeVisible()
  await page.evaluate(() => { window.location.hash = '#/invoices/inv-bharat-021' })
  await expect(page.getByText('This record is not available in this perspective.')).toBeVisible()
  await page.evaluate(() => { window.location.hash = '#/offices/delhi-ncr' })
  await expect(page.getByText('This record is not available in this perspective.')).toBeVisible()
})

test('intake validates rows before central approval', async ({ page }) => {
  await page.goto('./#/intake')
  await page.getByRole('combobox', { name: 'Preview as' }).selectOption('central')
  await page.getByRole('button', { name: 'Load demo CSV' }).click()
  await expect(page.getByText('clientId: client is not assigned to pune')).toBeVisible()
  await page.getByRole('button', { name: 'Approve valid rows' }).click()
  await expect(page.getByText('Approved valid rows are now authoritative in this session.')).toBeVisible()
})

test('every screen carries the demo footer with working links', async ({ page }) => {
  await page.goto('./#/offices')
  const footer = page.getByRole('contentinfo', { name: 'About this demo' })
  await expect(footer).toContainText('Demo with invented data. Built by Kaamchor.')
  await expect(footer.getByRole('link', { name: 'Kaamchor' })).toHaveAttribute('href', /utm_campaign=collections-dashboard-demo/)
  await expect(footer.getByRole('link', { name: 'More demos' })).toHaveAttribute('href', 'https://github.com/Kaamchor-Solutions/demos')
})
