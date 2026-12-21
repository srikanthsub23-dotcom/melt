// Writes the finished HTML into dist/index.html, so the page paints before any script runs.
import fs from 'node:fs'
const { render, shop } = await import('../dist-ssr/entry-server.js')
const e = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const head = `<title>${e(shop.title)}</title>
    <meta name="description" content="${e(shop.description)}" />
    <meta name="theme-color" content="${shop.colours.butter}" />
    <link rel="canonical" href="${shop.url}/" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${e(shop.title)}" />
    <meta property="og:description" content="${e(shop.description)}" />
    <meta property="og:image" content="${shop.url}/og.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="The word Melt filled with pink gelato on butter yellow" />
    <meta name="twitter:card" content="summary_large_image" />`
let html = fs.readFileSync('dist/index.html', 'utf8')
// the stylesheet is small, so inline it and save a round trip
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, h) => `<style>${fs.readFileSync('dist' + h, 'utf8')}</style>`)
html = html.replace('<!--head-->', () => head).replace('<!--app-->', () => render())
fs.writeFileSync('dist/index.html', html)
fs.rmSync('dist-ssr', { recursive: true })
console.log('prerendered', (html.length / 1024).toFixed(0) + ' kB')
