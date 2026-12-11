import { mkdir } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('capture portfolio screenshots', async ({ page }) => {
  test.skip(process.env.CAPTURE_SCREENSHOTS !== '1', 'Enable screenshot capture explicitly.')
  await mkdir('docs/screenshots', { recursive: true })
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Operations overview' })).toBeVisible()
  await page.screenshot({ path: 'docs/screenshots/overview.png', fullPage: true })
  await page.getByRole('link', { name: 'On-call schedule' }).click()
  await page.getByRole('button', { name: 'Enable dark theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.screenshot({ path: 'docs/screenshots/on-call-dark.png', fullPage: true })
})
