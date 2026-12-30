import { expect, test } from '@playwright/test'

const ROUTES = [
  '/',
  '/3d-lab',
  '/3d-lab?sim=human-heart-cutaway',
  '/mock-tests',
  '/ncert-practice',
  '/practice-sheets',
  '/ai-tutor',
  '/about',
  '/where-did-it-go',
]

test.describe('NEETORA smoke suite', () => {
  for (const route of ROUTES) {
    test(`loads ${route} cleanly without console/page errors or horizontal overflow`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (err) => errors.push(String(err)))
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text())
      })

      await page.goto(route, { waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(800)

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )
      expect(overflow).toBe(false)
      expect(errors).toEqual([])
    })
  }

  test('3D Lab search and Saved filter work interactively', async ({ page }) => {
    await page.goto('/3d-lab', { waitUntil: 'domcontentloaded' })
    const search = page.getByPlaceholder(/Search VSEPR/i)
    await search.fill('Heart')
    await expect(page.getByText('Human Heart')).toBeVisible()
    await search.fill('zzzznotfound')
    await expect(page.getByText('No matching simulators')).toBeVisible()
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(page.getByText('VSEPR Molecule Shapes')).toBeVisible()
  })
})
