// 品牌资产导出：从 src/assets/brand/logo-mark.svg 生成 favicon、apple-touch-icon、组合图与分享卡片。
// 用法：pnpm brand      （改过 Logo 或品牌名后重新运行）
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { site } from '../src/content/site.ts'
import { launchBrowser } from './lib/browser.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const master = join(root, 'src', 'assets', 'brand', 'logo-mark.svg')
const publicDir = join(root, 'public')
const brandDir = join(publicDir, 'brand')
const fontDir = join(root, 'src', 'assets', 'fonts')
mkdirSync(brandDir, { recursive: true })

const svg = readFileSync(master, 'utf8')
copyFileSync(master, join(publicDir, 'favicon.svg'))
copyFileSync(master, join(brandDir, 'logo-mark.svg'))

// 白色反白版（用于深色幻灯片或单色印制场景）：顶部纯白横翼 + 柔透白主干
const white = svg
  .replace(/<defs>[\s\S]*?<\/defs>\s*/, '')
  .replace('fill="url(#token-brand-top)"', 'fill="#FFFFFF"')
  .replace('fill="url(#token-brand-stem)"', 'fill="#FFFFFF" fill-opacity="0.86"')
  .replace('fill="#0A337A" fill-opacity="0.16"', 'fill="#0B1F3A" fill-opacity="0.12"')
writeFileSync(join(brandDir, 'logo-mark-white.svg'), white)

const fontData = (name) => {
  const path = join(fontDir, name)
  if (!existsSync(path)) return ''
  const mime = name.endsWith('.woff2') ? 'font/woff2' : 'font/ttf'
  return `url(data:${mime};base64,${readFileSync(path).toString('base64')}) format('${name.endsWith('.woff2') ? 'woff2' : 'truetype'}')`
}
const fontFace = `
  @font-face { font-family: 'Geist'; font-weight: 100 900; src: ${fontData('Geist-Variable.woff2')}; }
  @font-face { font-family: 'Noto Sans SC'; font-weight: 100 900; src: ${fontData('NotoSansSC-subset.woff2')}; }
`
const fontStack = "'Geist', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei UI', sans-serif"

const mark = (size, inner = svg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" fill="none">${inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg>`

// 180×180 主屏图标：清爽冰白微蓝底 + 居中无框流光 T（iOS 自己裁圆角）
const appleIcon = `
  <div id="shot" style="width:180px;height:180px;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,#ffffff 0%,#edf4ff 100%)">
    ${mark(126)}
  </div>`

const lockup = (name, bg) => `
  <div id="shot" style="display:inline-flex;align-items:center;gap:24px;padding:24px;background:${bg};font-family:${fontStack}">
    ${mark(96)}
    <div style="display:flex;align-items:center;gap:20px">
      <span style="font-size:52px;font-weight:600;line-height:1.1;color:${name};white-space:nowrap">${site.brand.name}</span>
      <span style="width:2px;height:44px;background:${name};opacity:.22"></span>
      <span style="font-size:30px;line-height:1.2;color:${name};opacity:.72;white-space:nowrap">${site.brand.tagline}</span>
    </div>
  </div>`

const og = `
  <div id="shot" style="width:1200px;height:630px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;padding:72px 80px;background:#ffffff;font-family:${fontStack}">
    <div style="display:flex;align-items:center;gap:18px">
      ${mark(56)}
      <span style="font-size:30px;font-weight:600;color:#0b1f3a">${site.brand.name}</span>
      <span style="width:1px;height:24px;background:#dde2e9"></span>
      <span style="font-size:24px;color:#66717f">${site.brand.tagline}</span>
    </div>
    <div>
      <p style="margin:0;font-size:72px;font-weight:600;line-height:1.16;color:#0b1f3a;white-space:nowrap">${site.hero.title.before} <span style="color:#1668dc">${site.hero.title.accent}</span><br/>${site.hero.title.after}</p>
      <p style="margin:24px 0 0;font-size:30px;color:#46546a">${site.hero.lead}</p>
    </div>
    <div style="display:flex;gap:14px">
      ${site.hero.points.map((point) => `<span style="padding:8px 20px;border-radius:999px;background:#eef1f5;font-size:22px;font-weight:600;color:#46546a">${point}</span>`).join('')}
    </div>
  </div>`

function pngToIco(png, size) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(1, 4)
  const entry = Buffer.alloc(16)
  entry.writeUInt8(size, 0)
  entry.writeUInt8(size, 1)
  entry.writeUInt16LE(1, 4)
  entry.writeUInt16LE(32, 6)
  entry.writeUInt32LE(png.length, 8)
  entry.writeUInt32LE(22, 12)
  return Buffer.concat([header, entry, png])
}

const browser = await launchBrowser()
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 })
  const shot = async (html, width, height, omitBackground) => {
    await page.setViewportSize({ width, height })
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>${fontFace} body{margin:0} #shot{box-sizing:border-box}</style>${html}`)
    await page.evaluate(() => document.fonts.ready)
    return page.locator('#shot').screenshot({ omitBackground })
  }

  const favicon = await shot(`<div id="shot" style="width:32px;height:32px">${mark(32)}</div>`, 32, 32, true)
  writeFileSync(join(publicDir, 'favicon.ico'), pngToIco(favicon, 32))
  writeFileSync(join(publicDir, 'apple-touch-icon.png'), await shot(appleIcon, 180, 180, false))
  writeFileSync(join(brandDir, 'logo-mark-512.png'), await shot(`<div id="shot" style="width:512px;height:512px">${mark(512)}</div>`, 512, 512, true))

  for (const [file, html] of [
    ['logo-lockup-light.png', lockup('#0b1f3a', 'transparent')],
    ['logo-lockup-dark.png', lockup('#f2f5f9', 'transparent')],
  ]) {
    writeFileSync(join(brandDir, file), await shot(html, 900, 160, true))
  }

  writeFileSync(join(publicDir, 'og-image.png'), await shot(og, 1200, 630, false))
} finally {
  await browser.close()
}

console.log('[brand] 已导出：favicon.svg / favicon.ico / apple-touch-icon.png / og-image.png / brand/*')
