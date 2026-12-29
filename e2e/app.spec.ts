import { expect, test, type Page } from '@playwright/test'
import { preview } from 'vite'

// Fixed days, so the tests do not depend on the weekday they run on.
const FRIDAY = '2026-12-25'
const THURSDAY = '2026-12-24'
const TUESDAY = '2026-12-22'
const NOW = new Date(2026, 11, 29, 9, 0)

async function start(page: Page, path: string) {
  await page.goto(`./#/${path}`)
  await page.getByRole('button', { name: 'I understand' }).click()
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: NOW })
})

test('a checked item is still checked after a reload', async ({ page }) => {
  await start(page, 'today')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tuesday')
  const item = page.getByRole('main').getByRole('checkbox').first()
  await item.click()
  await expect(item).toBeChecked()
  await page.reload()
  await expect(item).toBeChecked()
  // The safety note is for the first launch only.
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('a guided session can be finished, timers and all', async ({ page }) => {
  await start(page, `day/${TUESDAY}`)
  await page.getByRole('link', { name: 'Start session: Mobility' }).click()
  await page.getByRole('button', { name: 'Begin' }).click()

  // The first movement with a hold runs its timer for real, on a sped-up clock.
  let held = false
  for (let i = 0; i < 20; i++) {
    const timer = page.getByRole('button', { name: 'Start timer' })
    if (!held && (await timer.isVisible())) {
      await timer.click()
      await expect(page.getByText('Get into position')).toBeVisible()
      await page.clock.runFor(6_000)
      await expect(page.getByText('Get into position')).toBeHidden()
      held = true
    }
    const finish = page.getByRole('button', { name: 'Done, finish' })
    const last = await finish.isVisible()
    const heading = await page.getByRole('heading', { level: 1 }).textContent()
    await page.getByRole('button', { name: /^Done/ }).click()
    if (last) break
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(heading!)
  }
  expect(held).toBe(true)
  await expect(page.getByRole('heading', { name: 'Session finished' })).toBeVisible()
  await page.getByRole('button', { name: 'Back to the day' }).click()
  await page.goto('./#/progress')
  await page.getByRole('link', { name: /^December 22: / }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tuesday')
  await expect(page.getByRole('region', { name: 'Mobility' }).getByRole('checkbox', { checked: false })).toHaveCount(0)
})

test('a logged run is kept and shows its pace', async ({ page }) => {
  await start(page, `day/${THURSDAY}`)
  await page.getByLabel('Miles').fill('4.2')
  await page.getByLabel('Minutes').fill('42')
  await page.getByLabel('Seconds').fill('5')
  await page.getByRole('button', { name: 'Save run' }).click()
  await expect(page.getByRole('checkbox', { name: 'Hard run' })).toBeChecked()
  await page.reload()
  await expect(page.getByText('4.2 mi in 42:05, 10:01 per mile')).toBeVisible()
  await page.goto('./#/progress')
  await expect(page.getByRole('link', { name: /Hard run.*10:01 per mile/ })).toBeVisible()
})

test('Friday offers two workouts and remembers the choice', async ({ page }) => {
  await start(page, `day/${FRIDAY}`)
  const options = page.getByRole('group', { name: 'Choose a workout' }).getByRole('button')
  await expect(options).toHaveCount(2)
  await options.nth(1).click()
  await expect(options.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(options.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await expect(options.nth(0)).toHaveAttribute('aria-pressed', 'false')
})

test('export, reset and import bring the history back', async ({ page }) => {
  await start(page, `day/${TUESDAY}`)
  await page.getByRole('main').getByRole('checkbox').first().click()
  await page.goto('./#/exercise/plank')
  await page.getByRole('button', { name: 'Like', exact: true }).click()
  await page.goto('./#/settings')
  // Without a share sheet the file is downloaded, which is what a test can read.
  await page.evaluate(() => Object.defineProperty(navigator, 'canShare', { value: undefined }))
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('daily-movement-2026-12-29.json')
  const file = test.info().outputPath('backup.json')
  await download.saveAs(file)

  await page.getByRole('button', { name: 'Reset the app' }).click()
  await page.getByRole('button', { name: 'Erase' }).click()
  await page.getByRole('button', { name: 'I understand' }).click()
  await page.goto(`./#/day/${TUESDAY}`)
  await expect(page.getByRole('main').getByRole('checkbox').first()).not.toBeChecked()

  await page.goto('./#/settings')
  await page.locator('input[type=file]').setInputFiles(file)
  await page.getByRole('button', { name: 'Replace' }).click()
  await expect(page.getByText('Imported 1 day.')).toBeVisible()
  await page.goto('./#/likes')
  await expect(page.getByRole('main').getByRole('link', { name: /Forearm Plank/ })).toBeVisible()
  await page.goto(`./#/day/${TUESDAY}`)
  await expect(page.getByRole('main').getByRole('checkbox').first()).toBeChecked()
})

test('movements are tried one at a time, and every like and dislike is kept', async ({ page }) => {
  await start(page, '')
  await page.getByRole('main').getByRole('link', { name: /^Push/ }).click()
  const title = page.getByRole('heading', { level: 2 }).first()
  await expect(title).toHaveText('Push-Up')
  await page.getByRole('button', { name: 'Like', exact: true }).click()
  await expect(title).not.toHaveText('Push-Up')
  const second = await title.textContent()
  await page.getByRole('button', { name: 'Dislike' }).click()
  await expect(title).not.toHaveText(second!)
  const third = await title.textContent()
  await expect(page.getByText(/^2 of \d+ decided, 1 liked$/)).toBeVisible()

  // The three dots switch type, and coming back carries on at the first one still open.
  await page.getByRole('button', { name: 'Choose a type of movement' }).click()
  await page.getByRole('dialog').getByRole('link', { name: /^Qigong/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Qigong')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: 'Choose a type of movement' }).click()
  await page.getByRole('dialog').getByRole('link', { name: /^Push/ }).click()
  await expect(title).toHaveText(third!)

  // Opening the app again lands on the same movement.
  await page.goto('./#/settings')
  await page.goto('./#/explore')
  await page.reload()
  await expect(title).toHaveText(third!)

  await page.goto('./#/likes')
  await page.reload()
  await expect(page.getByRole('main').getByRole('link', { name: /^Push-Up/ })).toBeVisible()
  await page.getByRole('button', { name: /^Disliked/ }).click()
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('main').getByRole('listitem')).toContainText(second!)
})

test('works with the server gone', async ({ page }) => {
  const server = await preview({ preview: { port: 0 }, logLevel: 'silent' })
  const url = server.resolvedUrls!.local[0]
  await page.goto(`${url}#/today`)
  await page.getByRole('button', { name: 'I understand' }).click()
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.getByRole('main').getByRole('checkbox').first().click()
  await server.close()
  await expect(async () => expect(await fetch(url).catch(() => 'gone')).toBe('gone')).toPass()

  await page.reload()
  await expect(page.getByRole('main').getByRole('checkbox').first()).toBeChecked()
  await page.goto(`${url}#/exercise/cat-cow`)
  await expect(page.getByRole('heading', { level: 1, name: 'Cat-cow' })).toBeVisible()
  await expect(page.locator('.stills svg').first()).toBeVisible()
  const font = await page.evaluate(async () => (await document.fonts.load('16px "Atkinson Hyperlegible Next Variable"')).length)
  expect(font).toBeGreaterThan(0)
})
