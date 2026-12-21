// Builds every web image. A file in media/replace/ beats the original with the same name,
// whatever its extension, so new artwork goes live by dropping it in.   npm run images
// Names are listed in IMAGE_PROMPTS.md.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import sharp from 'sharp'

const OUT = 'public/img', MAN = 'src/generated/images.json'
fs.mkdirSync(OUT, { recursive: true })
const old = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN)) : {}
const list = (d) => (fs.existsSync(d) ? fs.readdirSync(d) : []).filter((f) => /\.(png|jpe?g|webp|avif)$/i.test(f)).map((f) => [path.parse(f).name, path.join(d, f)])
const files = new Map(list('media/originals'))
const isLayer = (n) => /^(base|scoop|sauce|topping)-/.test(n)

/** Generators can't give transparency or line up with the other layers, so do both here:
 *  key out the flat blue ground, then fit the subject to the exact box of the layer it replaces. */
async function fit(file, box, w, h) {
  let im = sharp(file).ensureAlpha(); const { data: d, info } = await im.raw().toBuffer({ resolveWithObject: true })
  const px = info.width * info.height
  let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 10) clear++
  if (clear < px * 0.02) {
    const at = (x, y) => (y * info.width + x) * 4, c = [at(4, 4), at(info.width - 5, 4), at(4, info.height - 5), at(info.width - 5, info.height - 5)]
    const g = [0, 1, 2].map((k) => c.map((i) => d[i + k]).sort((p, q) => p - q)[1])
    for (let i = 0; i < d.length; i += 4) {
      const far = Math.max(Math.abs(d[i] - g[0]), Math.abs(d[i + 1] - g[1]), Math.abs(d[i + 2] - g[2]))
      const al = Math.min(1, Math.max(0, (far - 45) / 55)); d[i + 3] = al * 255
      if (al > 0 && al < 1) for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, Math.max(0, (d[i + k] - (1 - al) * g[k]) / Math.max(al, 0.25)))
    }
  }
  const cut = await sharp(d, { raw: { width: info.width, height: info.height, channels: 4 } }).trim({ background: '#0000', threshold: 12 }).png().toBuffer()
  const m = await sharp(cut).metadata()
  if (m.width < box.w * 0.9 && m.height < box.h * 0.9) console.warn(`  ! ${file}: subject is only ${m.width}px wide, smaller than the ${box.w}px it replaces. Make a larger one.`)
  const inner = await sharp(cut).resize(box.w, box.h, { fit: 'contain', position: 'bottom', background: '#0000' }).png().toBuffer()
  return sharp({ create: { width: w, height: h, channels: 4, background: '#0000' } }).composite([{ input: inner, left: box.x, top: box.y }]).png().toBuffer()
}
async function boxOf(...names) {
  let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0, w, h
  for (const n of names) {
    const { data, info } = await sharp(files.get(n)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); w = info.width; h = info.height
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  }
  return [{ x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, w, h]
}
// dishes that become large items as soon as their photo turns up
const WAITING = ['menu-glass']
const READY = 'media/.fitted'
for (const [name, file] of list('media/replace')) {
  fs.mkdirSync(READY, { recursive: true })
  const put = (n, buf) => { fs.writeFileSync(`${READY}/${n}.png`, buf); files.set(n, `${READY}/${n}.png`); console.log('swapped in', n) }
  if (/^base-[a-z]+$/.test(name) && files.has(`${name}-back`)) {
    // one picture of the empty bowl becomes the part behind the scoops and the part in front of them
    const front = files.get(`${name}-front`), whole = await fit(file, ...(await boxOf(`${name}-back`, `${name}-front`)))
    put(`${name}-back`, whole)
    put(`${name}-front`, await sharp(whole).composite([{ input: front, blend: 'dest-in' }]).png().toBuffer())
  } else if (!files.has(name) && !WAITING.includes(name)) console.warn(`  ! media/replace/${path.basename(file)} matches no image on the site. Check the name against IMAGE_PROMPTS.md.`)
  else if (isLayer(name)) put(name, await fit(file, ...(await boxOf(name))))
  else { files.set(name, file); console.log('swapped in', name) }
}
const man = {}

async function one([name, file]) {
  const cut = isLayer(name)
  const hash = crypto.createHash('md5').update(fs.readFileSync(file)).update('v3').digest('hex').slice(0, 8)
  const meta = await sharp(file).metadata()
  const want = cut ? (name.startsWith('scoop') ? [220, 440, 800] : [220, 560, 1000]) : [480, 800, 1200, 1800, 2400]
  const widths = want.filter((w) => w <= meta.width)          // never enlarge
  if (!widths.length) widths.push(meta.width)
  man[name] = { w: meta.width, h: meta.height, widths, hash }
  if (old[name]?.hash === hash && widths.every((w) => fs.existsSync(`${OUT}/${name}-${w}.avif`))) return
  await Promise.all(widths.map(async (w) => {
    const im = sharp(file).resize({ width: w })
    await im.clone().avif({ quality: cut ? 58 : 56, effort: 4 }).toFile(`${OUT}/${name}-${w}.avif`)
    await im.clone().webp({ quality: cut ? 80 : 78, alphaQuality: 88 }).toFile(`${OUT}/${name}-${w}.webp`)
  }))
  console.log('built', name, widths.join(' '))
}
/** Picker thumbnails: each layer trimmed to what's in it and centred in a square. */
async function thumb([name, file]) {
  if (!isLayer(name)) return
  man[name].thumb = man[name].hash + (/^(sauce|topping)-/.test(name) ? man['scoop-clotted'].hash + man['scoop-chocolate'].hash : '')
  if (old[name]?.thumb === man[name].thumb && fs.existsSync(`${OUT}/thumb-${name}.avif`)) return
  // a sauce or topping on its own reads as nothing much, so show it on a scoop
  if (/^(sauce|topping)-/.test(name)) {
    const on = await sharp(files.get(`scoop-${/condensed|honeycomb/.test(name) ? 'chocolate' : 'clotted'}`)).resize(570).toBuffer()
    const parts = [{ input: on, left: 83, top: 393 }, { input: file, left: 40, top: 0 }]
    file = await sharp({ create: { width: 816, height: 966, channels: 4, background: '#0000' } }).composite(name === 'topping-curl' ? parts.reverse() : parts).png().toBuffer()
  }
  const cut = await sharp(file).trim({ background: '#0000', threshold: 12 }).toBuffer()
  const im = sharp(cut).resize(228, 228, { fit: 'contain', background: '#0000' })
  await im.clone().avif({ quality: 58 }).toFile(`${OUT}/thumb-${name}.avif`)
  await im.clone().webp({ quality: 80 }).toFile(`${OUT}/thumb-${name}.webp`)
}
const queue = [...files]
await Promise.all([0, 1].map(async () => { while (queue.length) { const f = queue.shift(); await one(f) } }))
for (const f of files) await thumb(f)
fs.writeFileSync(MAN, JSON.stringify(Object.fromEntries(Object.entries(man).sort()), null, 1) + '\n')
console.log(Object.keys(man).length, 'images ready')
