// Draws the app icons from one of the app's own pictures. Needs the dev server:
//   npm run dev -- --port 5199
//   node scripts/icons.mjs [exercise-id/pose]
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const [pose = 'draw-the-bow/1', folder = 'public'] = process.argv.slice(2)
const [id] = pose.split('/')
mkdirSync(folder, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 512, height: 512 } })
await page.goto(`http://localhost:5199/pose-review?only=${id}`)
const { figure, box } = await page.locator(`[data-pose="${pose}"] svg`).evaluate((svg) => {
  svg.querySelectorAll('.fig-floor, .fig-wall, .fig-work, .fig-work-far, .fig-arrow, .fig-arrow-halo, text').forEach((el) => el.remove())
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const el of svg.querySelectorAll('path')) {
    const b = el.getBBox()
    if (!b.width && !b.height) continue
    x0 = Math.min(x0, b.x)
    y0 = Math.min(y0, b.y)
    x1 = Math.max(x1, b.x + b.width)
    y1 = Math.max(y1, b.y + b.height)
  }
  return { figure: svg.innerHTML, box: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } }
})

// Android may crop an icon to a circle, so the maskable one keeps everything nearer the middle.
const icons = [
  { file: 'icon-192.png', size: 192, fill: 0.76 },
  { file: 'icon-512.png', size: 512, fill: 0.76 },
  { file: 'icon-maskable-512.png', size: 512, fill: 0.58 },
  { file: 'apple-touch-icon.png', size: 180, fill: 0.76 },
]
for (const { file, size, fill } of icons) {
  const side = Math.max(box.width, box.height) / fill
  const view = [box.x + box.width / 2 - side / 2, box.y + box.height / 2 - side / 2, side, side].join(' ')
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>
    body { margin: 0; background: #1d5a50 }
    svg { display: block; width: 100vw; height: 100vh }
    path { stroke-linejoin: round; stroke-linecap: round }
    .fig-halo { fill: #1d5a50; stroke: #1d5a50 }
    .fig-body, .fig-face { fill: #f3f5f2 }
    .fig-body-far { fill: #c4d9d1 }
    .fig-cloth { fill: #8dbcab }
    .fig-cloth-far { fill: #6ba492 }
  </style><svg viewBox="${view}">${figure}</svg>`)
  await page.screenshot({ path: `${folder}/${file}` })
}
await browser.close()
