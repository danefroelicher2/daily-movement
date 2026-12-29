import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const DAY = '2026-12-22'
const screens = {
  'explore types': 'explore',
  explore: 'explore/push/push-up',
  'explore list': 'explore/push/all',
  likes: 'likes',
  day: `day/${DAY}`,
  friday: 'day/2026-12-25',
  run: 'day/2026-12-24',
  guide: 'exercise/goblet-squat',
  library: 'library',
  progress: 'progress',
  settings: 'settings',
  'session start': `session/${DAY}/mobility`,
  session: `session/${DAY}/mobility`,
}

for (const theme of ['light', 'dark'] as const) {
  test(`every screen is accessible, with 48px targets, in ${theme}`, async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 11, 29, 9, 0) })
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('./')
    await page.getByRole('button', { name: 'I understand' }).click()
    for (const [name, path] of Object.entries(screens)) {
      await page.goto(`./#/${path}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      if (name === 'session') {
        await page.reload()
        await page.getByRole('button', { name: 'Begin' }).click()
      }
      if (name === 'explore') {
        // Checked with the menu open first, then without it below.
        await page.getByRole('button', { name: 'Choose a type of movement' }).click()
        const open = await new AxeBuilder({ page }).analyze()
        expect.soft(open.violations.map((v) => v.id), 'menu').toEqual([])
        await page.getByRole('button', { name: 'Close' }).click()
      }
      const { violations } = await new AxeBuilder({ page }).analyze()
      const problems = violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target} ${n.failureSummary}`))
      expect.soft(problems, name).toEqual([])

      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('a, button, summary, input:not([hidden]), select')]
          .map((el) => (el.matches('[type=checkbox], [type=radio]') ? (el.closest('label') ?? el) : el))
          .map((el) => ({ el, box: el.getBoundingClientRect() }))
          .filter(({ box }) => box.width > 0 && (box.height < 47.5 || box.width < 47.5))
          .map(({ el, box }) => `${el.outerHTML.slice(0, 90)} ${Math.round(box.width)}x${Math.round(box.height)}`),
      )
      expect.soft(small, name).toEqual([])
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(390)
    }
  })
}
