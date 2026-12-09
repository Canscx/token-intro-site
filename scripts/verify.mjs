// 多视口、双主题验证：截图 + 横向溢出、裁切文字、图片、字体、控制台错误、对比度与功能断言。
// 用法：pnpm verify [-- --single]     （--single 验证 dist-single/index.html）
import { createHash } from 'node:crypto'
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { launchBrowser } from './lib/browser.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const single = process.argv.includes('--single')
const outDir = join(root, '.verify')
mkdirSync(outDir, { recursive: true })

const viewports = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1024, height: 768 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'wide', width: 1920, height: 1080 },
]

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
}

function serve(dir) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const file = join(dir, path === '/' ? 'index.html' : path)
    if (!file.startsWith(dir) || !existsSync(file) || statSync(file).isDirectory()) {
      res.writeHead(404).end('not found')
      return
    }
    res.writeHead(200, { 'content-type': mime[extname(file)] ?? 'application/octet-stream' })
    createReadStream(file).pipe(res)
  })
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)))
}

const problems = []
const report = (message) => {
  problems.push(message)
  console.error(`[verify] ${message}`)
}

let server = null
let baseUrl
if (single) {
  const file = join(root, 'dist-single', 'index.html')
  if (!existsSync(file)) {
    console.error('[verify] 没有 dist-single/index.html，请先运行 pnpm build:single')
    process.exit(1)
  }
  baseUrl = pathToFileURL(file).href
} else {
  server = await serve(join(root, 'dist'))
  baseUrl = `http://127.0.0.1:${server.address().port}/`
}

// 页面内执行的检查
const audit = () => {
  const result = { overflow: [], clipped: [], images: [], contrast: [], fonts: {} }
  const vw = window.innerWidth

  for (const el of document.querySelectorAll('body *')) {
    const style = getComputedStyle(el)
    if (style.display === 'none' || style.visibility === 'hidden') continue
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 && rect.height === 0) continue
    if (el.closest('.sr-only') || el.classList.contains('sr-only')) continue

    if ((rect.right > vw + 1 || rect.left < -1) && style.position !== 'fixed') {
      const tag = `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''}`
      if (result.overflow.length < 8) result.overflow.push(`${tag} (${Math.round(rect.left)}..${Math.round(rect.right)})`)
    }

    const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim())
    if (hasText) {
      const clipX = style.overflowX === 'hidden' || style.overflowX === 'clip'
      const clipY = style.overflowY === 'hidden' || style.overflowY === 'clip'
      if ((clipX && el.scrollWidth > el.clientWidth + 1) || (clipY && el.scrollHeight > el.clientHeight + 1)) {
        if (result.clipped.length < 8) result.clipped.push(`${el.tagName.toLowerCase()} "${(el.textContent || '').trim().slice(0, 18)}"`)
      }
    }
  }

  for (const img of document.images) {
    // 关闭的弹层里的图片由浏览器延迟加载，不计入
    if (img.getBoundingClientRect().width === 0) continue
    if (!img.complete || img.naturalWidth === 0) result.images.push(img.alt || img.src.slice(0, 60))
  }

  // 对比度：文字颜色与向上找到的第一个不透明背景
  // 用 1×1 画布把任意 CSS 颜色写法（rgb / rgba / color(srgb …)）统一成 0–255 的 RGBA
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const parse = (value) => {
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = '#000000'
    ctx.fillStyle = value
    ctx.fillRect(0, 0, 1, 1)
    const data = ctx.getImageData(0, 0, 1, 1).data
    return [data[0], data[1], data[2], data[3] / 255]
  }
  const channel = (v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
  const over = (fg, bg) => {
    const a = fg[3] ?? 1
    return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1]
  }
  const backgroundOf = (el) => {
    const stack = []
    let node = el
    while (node && node !== document.documentElement) {
      const bg = parse(getComputedStyle(node).backgroundColor)
      if (bg[3] > 0) stack.push(bg)
      if (bg[3] === 1) break
      node = node.parentElement
    }
    let color = [255, 255, 255, 1]
    for (const bg of stack.reverse()) color = over(bg, color)
    return color
  }
  const seen = new Set()
  for (const el of document.querySelectorAll('body *')) {
    const text = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent.trim())
      .join(' ')
    if (!text) continue
    const style = getComputedStyle(el)
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) continue
    const size = parseFloat(style.fontSize)
    const weight = Number(style.fontWeight) || 400
    const large = size >= 24 || (size >= 18.66 && weight >= 700)
    const fg = parse(style.color)
    const bg = backgroundOf(el)
    const fgOn = over(fg, bg)
    const l1 = luminance(fgOn)
    const l2 = luminance(bg)
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
    const need = large ? 3 : 4.5
    const key = `${style.color}|${size}|${weight}|${text.slice(0, 12)}`
    if (ratio < need && !seen.has(key)) {
      seen.add(key)
      if (result.contrast.length < 12) result.contrast.push(`${ratio.toFixed(2)}:1 (需 ${need}) ${Math.round(size)}px "${text.slice(0, 16)}"`)
    }
  }

  result.fonts = {
    noto: document.fonts.check('16px "Noto Sans SC"', '算力'),
    geist: document.fonts.check('16px "Geist"', 'Token 2.5%'),
  }
  result.scrollWidth = document.documentElement.scrollWidth
  result.innerWidth = vw
  result.theme = document.documentElement.getAttribute('data-theme')
  return result
}

const settle = async (page) => {
  await page.evaluate(() => document.fonts.ready)
  // 滚一遍页面，触发入场动画，再回到顶部
  await page.evaluate(async () => {
    const html = document.documentElement
    const previous = html.style.scrollBehavior
    html.style.scrollBehavior = 'auto'
    const step = Math.max(300, window.innerHeight * 0.8)
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 60))
    }
    window.scrollTo(0, 0)
    await new Promise((r) => setTimeout(r, 400))
    html.style.scrollBehavior = previous
  })
}

const browser = await launchBrowser()
try {
  // ── 1) 多视口 × 双主题 ──
  for (const vp of viewports) {
    for (const theme of ['light', 'dark']) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 })
      const page = await context.newPage()
      const errors = []
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text())
      })
      page.on('pageerror', (error) => errors.push(String(error)))
      await page.addInitScript((value) => {
        try {
          localStorage.setItem('theme', value)
        } catch {}
      }, theme)
      await page.goto(baseUrl, { waitUntil: 'load' })
      await settle(page)
      const a = await page.evaluate(audit)
      const label = `${vp.name}-${theme}`
      if (a.scrollWidth > a.innerWidth) report(`${label}: 页面横向溢出 ${a.scrollWidth} > ${a.innerWidth}；元素：${a.overflow.join('，') || '未定位'}`)
      if (a.overflow.length) report(`${label}: 元素超出视口：${a.overflow.join('，')}`)
      if (a.clipped.length) report(`${label}: 文字被裁切：${a.clipped.join('，')}`)
      if (a.images.length) report(`${label}: 图片未加载：${a.images.join('，')}`)
      if (a.contrast.length) report(`${label}: 对比度不足：${a.contrast.join('；')}`)
      if (!a.fonts.noto || !a.fonts.geist) report(`${label}: 字体未加载 ${JSON.stringify(a.fonts)}`)
      if (a.theme !== theme) report(`${label}: 主题为 ${a.theme}`)
      if (errors.length) report(`${label}: 控制台错误：${errors.join(' | ')}`)
      await page.screenshot({ path: join(outDir, `${label}.png`), fullPage: true })
      await context.close()
    }
  }

  // ── 2) 功能断言（桌面，浅色）──
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })
  const page = await context.newPage()
  await page.goto(baseUrl, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)

  // 品牌资源
  if (single) {
    const html = readFileSync(join(root, 'dist-single', 'index.html'), 'utf8')
    if (!html.includes('rel="icon" href="data:image/svg+xml')) report('单文件版未内联 favicon')
  } else {
    for (const asset of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'og-image.png']) {
      const response = await page.request.get(new URL(asset, baseUrl).href)
      const body = await response.body()
      if (response.status() !== 200 || body.length < 100) report(`品牌资源不可用：${asset}`)
    }
  }

  // 主题切换与记忆
  await page.getByRole('button', { name: '切换到深色模式' }).click()
  if ((await page.getAttribute('html', 'data-theme')) !== 'dark') report('主题切换后未变为深色')
  await page.reload({ waitUntil: 'load' })
  if ((await page.getAttribute('html', 'data-theme')) !== 'dark') report('刷新后主题未保持')
  await page.getByRole('button', { name: '切换到浅色模式' }).click()

  // 平台入口
  const links = await page.locator('#platforms a[target="_blank"]').evaluateAll((els) =>
    els.map((el) => ({ href: el.getAttribute('href'), target: el.getAttribute('target'), rel: el.getAttribute('rel') })),
  )
  const expected = ['http://admin.token.ylrzcloud.com', 'http://agent.token.ylrzcloud.com', 'http://token.ylrzcloud.com']
  if (JSON.stringify(links.map((l) => l.href)) !== JSON.stringify(expected)) report(`平台链接不正确：${JSON.stringify(links)}`)
  if (links.some((l) => l.target !== '_blank' || !(l.rel || '').includes('noopener'))) report('平台链接缺少 target=_blank 或 rel=noopener')

  // 模板下载：文件名与内容
  const sha = (buffer) => createHash('sha256').update(buffer).digest('hex')
  const sources = {
    '网银信息及邮寄地址填写模版.xlsx': join(root, 'src', 'assets', 'downloads', 'bank-and-mailing-template.xlsx'),
    '开票信息模版.docx': join(root, 'src', 'assets', 'downloads', 'invoice-info-template.docx'),
  }
  for (const name of Object.keys(sources)) {
    const [download] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), page.getByRole('link', { name: `下载${name.replace(/\.(xlsx|docx)$/, '')}` }).click()])
    if (download.suggestedFilename() !== name) report(`下载文件名应为 ${name}，实际 ${download.suggestedFilename()}`)
    const path = await download.path()
    if (!path || sha(readFileSync(path)) !== sha(readFileSync(sources[name]))) report(`下载内容与原模板不一致：${name}`)
  }

  // 发票放大
  await page.getByRole('button', { name: /放大查看/ }).click()
  if (!(await page.locator('dialog[open]').count())) report('发票放大弹层未打开')
  await page.keyboard.press('Escape')
  if (await page.locator('dialog[open]').count()) report('发票放大弹层按 Esc 未关闭')

  // 准入清单
  const first = page.locator('#requirements input[type="checkbox"]').first()
  await first.check()
  if (!(await page.locator('#requirements').innerText()).includes('已准备 1 / 13 项')) report('清单进度未更新')
  await page.reload({ waitUntil: 'load' })
  if (!(await page.locator('#requirements input[type="checkbox"]').first().isChecked())) report('清单勾选刷新后未保留')
  await page.getByRole('button', { name: '重置' }).click()
  if (await page.locator('#requirements input[type="checkbox"]:checked').count()) report('清单重置失败')

  // 凭据
  const theme = readFileSync(join(root, '文档或文件', '主题.txt'), 'utf8')
  const secrets = theme
    .split(/\r?\n/)
    .map((line) => /^(账号|密码|手机号)[：:]\s*(.+)$/.exec(line.trim()))
    .filter(Boolean)
    .map((m) => m[2].trim())
    .filter((v) => v.length >= 4)
  const html = await page.content()
  if (secrets.some((s) => html.includes(s))) report('页面内容中发现账号、密码或手机号')

  await context.close()

  // ── 3) 移动端菜单 ──
  const mobile = await browser.newContext({ viewport: { width: 375, height: 812 } })
  const mpage = await mobile.newPage()
  await mpage.goto(baseUrl, { waitUntil: 'load' })
  await mpage.getByRole('button', { name: '打开导航菜单' }).click()
  if (!(await mpage.locator('#nav-drawer[open]').count())) report('移动端菜单未打开')
  await mpage.locator('#nav-drawer').getByRole('link', { name: '合作版本' }).click()
  if (await mpage.locator('#nav-drawer[open]').count()) report('移动端菜单点击后未关闭')
  await mobile.close()
} finally {
  await browser.close()
  server?.close()
}

if (problems.length) {
  console.error(`[verify] 共 ${problems.length} 个问题`)
  process.exit(1)
}
console.log(`[verify] 全部通过：${viewports.length} 个视口 × 2 个主题，截图在 .verify/（${single ? '单文件版' : 'dist'}）`)
