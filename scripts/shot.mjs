// Development helper: node scripts/shot.mjs <out.png> <path> [width] [scheme] [full]
import { chromium } from '@playwright/test'
const [out, path = '/', width = '390', scheme = 'light', full = 'full'] = process.argv.slice(2)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: +width, height: 844 }, colorScheme: scheme })
page.on('pageerror', (e) => console.log('page error:', e.message))
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()))
await page.goto(`http://localhost:5199${path}`)
await page.waitForTimeout(700)
await page.screenshot({ path: out, fullPage: full === 'full' })
await browser.close()
