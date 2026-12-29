// Development helper: node scripts/review-poses.mjs <out.png> [ids,comma,separated] [scheme]
import { chromium } from '@playwright/test'
const [out, only = '', scheme = 'light'] = process.argv.slice(2)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1300, height: 900 }, colorScheme: scheme })
page.on('pageerror', (e) => console.log('page error:', e.message))
await page.goto(`http://localhost:5199/pose-review${only ? `?only=${only}` : ''}`)
await page.waitForSelector('figure')
await page.waitForTimeout(400)
await page.screenshot({ path: out, fullPage: true })
await browser.close()
