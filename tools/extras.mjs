// Draws the share image, the touch icon and the 404 page from the shop config, the letters and the footage still.
// npm run extras   (needs Chromium through Playwright: npx playwright install chromium)
import fs from 'node:fs'
import { createRequire } from 'node:module'
const { letters } = await import('../src/generated/letters.ts')
const { shop } = await import('../src/shop.config.ts')
const { drip } = await import('../src/lib/drip.ts')
const c = shop.colours
const l = letters.wide
const font = `@font-face{font-family:B;src:url(/fonts/bagel-fat-one.woff2)}@font-face{font-family:F;src:url(/fonts/figtree.woff2);font-weight:300 900}`
const file = (p) => `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`

// ---- 404: static, no scripts
const runs = { w: 1440, edge: 60, runs: [[110, 24, 150], [250, 40, 330], [392, 18, 90], [560, 30, 210], [700, 16, 60], [842, 44, 400], [1010, 22, 130], [1172, 34, 260], [1330, 20, 100]] }
fs.writeFileSync('public/404.html', `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>This page has melted | ${shop.name}</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>${font}
*{margin:0;box-sizing:border-box}body{min-height:100svh;background:${c.lilac};color:${c.cocoa};font:500 1.1875rem/1.5 F,Arial,sans-serif;display:flex;flex-direction:column}
svg{display:block;width:max(100%,820px);height:auto;max-height:42svh;flex:none;margin-bottom:auto}body{overflow-x:clip}
main{padding:2.5rem 1.25rem 2.5rem}h1{font:400 clamp(3.6rem,13vw,10.5rem)/.9 B,'Arial Black',sans-serif;max-width:9ch}
p{margin:1.4rem 0 1.6rem;max-width:26rem}a{display:inline-flex;align-items:center;min-height:3.5rem;padding:.9rem 1.7rem 1rem;font-weight:650;text-decoration:none;color:${c.milk};background:${c.cocoa};border-radius:1.5rem 1.5rem 2.1rem 2.1rem/1.3rem 1.3rem 2.3rem 2.3rem}
a:focus-visible{outline:3px solid ${c.cocoa};outline-offset:4px}@media(min-width:768px){main{padding:3rem}}</style></head>
<body><svg viewBox="0 0 1440 470" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${drip(runs, 1)}" fill="${c.strawberry}"/></svg>
<main><h1>This page has melted</h1><p>It was here, somebody left it in the sun, and now it isn’t. The menu is still frozen solid.</p><a href="/#menu">See the menu</a></main></body></html>
`)

// ---- share image and touch icon
const { chromium } = createRequire(import.meta.url)('playwright')
const b = await chromium.launch()
const shoot = async (w, h, html, out, type) => {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.setContent(html.replaceAll('/fonts/bagel-fat-one.woff2', `data:font/woff2;base64,${fs.readFileSync('public/fonts/bagel-fat-one.woff2').toString('base64')}`).replaceAll('/fonts/figtree.woff2', `data:font/woff2;base64,${fs.readFileSync('public/fonts/figtree.woff2').toString('base64')}`))
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300)
  await p.screenshot({ path: out, type, ...(type === 'jpeg' ? { quality: 86 } : {}) }); await p.close()
}
await shoot(1200, 630, `<style>${font}*{margin:0}body{background:${c.butter};width:1200px;height:630px;overflow:hidden;position:relative}
img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}svg{position:absolute;overflow:visible;left:120px;top:32px;width:960px}
p{position:absolute;left:0;right:0;text-align:center;bottom:34px;font:600 31px/1.25 F;color:${c.cocoa}}</style>
<img src="${file('media/originals/hero-wide.png')}"><svg viewBox="0 0 ${l.w} ${l.h}"><path fill-rule="evenodd" fill="${c.butter}" d="M-9000 -9000H9000V9000H-9000Z${l.d}"/></svg><p>${shop.heroLine}</p>`, 'public/og.jpg', 'jpeg')
const icon = fs.readFileSync('public/favicon.svg', 'utf8')
await shoot(180, 180, `<style>*{margin:0}body{background:${c.butter}}svg{width:180px;height:180px;display:block}</style>${icon}`, 'public/apple-touch-icon.png', 'png')
await b.close()
