// 多视口、双主题验证：截图 + 横向溢出、裁切文字、图片、字体、控制台错误、对比度与功能断言。
// 用法：pnpm verify [-- --single]     （--single 验证 dist-single/index.html）
import { createHash } from 'node:crypto'
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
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
  '.mp4': 'video/mp4',
}

function serve(dir) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const file = join(dir, path === '/' ? 'index.html' : path)
    if (!file.startsWith(dir) || !existsSync(file) || statSync(file).isDirectory()) {
      res.writeHead(404).end('not found')
      return
    }
    const headers = { 'content-type': mime[extname(file)] ?? 'application/octet-stream', 'accept-ranges': 'bytes' }
    const size = statSync(file).size
    // 视频按 Range 分段请求，和真实静态服务器一致
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '')
    if (range) {
      const start = Number(range[1])
      const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
      if (start > end) {
        res.writeHead(416, { 'content-range': `bytes */${size}` }).end()
        return
      }
      res.writeHead(206, { ...headers, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 })
      createReadStream(file, { start, end }).pipe(res)
      return
    }
    res.writeHead(200, { ...headers, 'content-length': size })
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
  // 等首屏打字机打完，截图与审计都取终态
  try {
    await page.waitForFunction(
      () => document.querySelector('[data-typewriter]')?.getAttribute('data-phase') === 'done',
      null,
      { timeout: 5000 },
    )
  } catch {
    report('首屏打字机 5 秒内没有结束')
  }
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

      // 窄屏竖向时间轴：最后一步上方有连线，线不伸到最后一个图标下方（对截图取像素判断）
      if (vp.width <= 767) {
        const steps = page.locator('#process ol')
        const shot = await steps.screenshot()
        const probe = await steps.evaluate(async (list, data) => {
          const image = new Image()
          image.src = 'data:image/png;base64,' + data
          await image.decode()
          const canvas = document.createElement('canvas')
          canvas.width = image.width
          canvas.height = image.height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(image, 0, 0)
          const top = list.getBoundingClientRect().top
          const last = list.lastElementChild
          const lastTop = last.getBoundingClientRect().top - top
          const plateBottom = last.children[1].getBoundingClientRect().bottom - top
          const belowY = Math.round(plateBottom + 14)
          const row = (y) => [19, 20, 21].map((x) => Array.from(ctx.getImageData(x, Math.round(y), 1, 1).data.slice(0, 3)))
          return {
            between: row(lastTop - 14),
            below: row(belowY),
            bg: Array.from(ctx.getImageData(4, belowY, 1, 1).data.slice(0, 3)),
          }
        }, shot.toString('base64'))
        const near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) <= 12
        if (!probe.between.some((color) => !near(color, probe.bg))) report(`${label}: 竖向时间轴在最后一步上方应有连线`)
        if (probe.below.some((color) => !near(color, probe.bg))) report(`${label}: 竖向时间轴的线伸到了最后一个图标下方`)
      }
      await context.close()
    }
  }

  // ── 2) 功能断言（桌面，浅色）──
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })
  const page = await context.newPage()
  // 打字可能在页面加载完成前就结束，所以从文档一开始就在页面里采样
  await page.addInitScript(() => {
    const snapshot = () => {
      const title = document.querySelector('#hero-title')
      const box = document.querySelector('[data-typewriter]')
      const line2 = title.querySelector(':scope > span:last-child')
      return {
        boxWidth: box.getBoundingClientRect().width,
        titleHeight: title.getBoundingClientRect().height,
        line2Offset: line2.getBoundingClientRect().top - title.getBoundingClientRect().top,
      }
    }
    const state = { samples: [], first: null, snapshot }
    window.__typing = state
    const timer = setInterval(() => {
      const live = document.querySelector('[data-typewriter-live]')
      if (!live) return
      // 版面基准取第一个字母出现的那一刻（字体已就绪），到打完都不应再变
      if (!state.first && live.textContent.length > 0) state.first = snapshot()
      const caret = document.querySelector('[data-caret]')
      state.samples.push({
        t: performance.now(),
        n: live.textContent.length,
        // 光标：null = 已移除，'1' / '0' = 当前不透明度
        caret: caret ? getComputedStyle(caret).opacity : null,
      })
      if (document.querySelector('[data-typewriter]')?.getAttribute('data-phase') === 'done') clearInterval(timer)
    }, 20)
  })
  await page.goto(baseUrl, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)

  // ── 首屏打字机 ──
  await page.waitForFunction(
    () => document.querySelector('[data-typewriter]')?.getAttribute('data-phase') === 'done',
    null,
    { timeout: 5000 },
  )
  const typing = await page.evaluate(() => {
    const live = document.querySelector('[data-typewriter-live]')
    const state = window.__typing
    return {
      samples: state.samples.map((sample) => sample.n),
      times: state.samples.map((sample) => Math.round(sample.t)),
      carets: state.samples.map((sample) => sample.caret),
      before: state.first,
      after: state.snapshot(),
      text: live.textContent,
      caret: document.querySelectorAll('[data-caret]').length,
    }
  })
  const moved = !typing.before || ['boxWidth', 'titleHeight', 'line2Offset'].some((key) => Math.abs(typing.before[key] - typing.after[key]) > 1)
  const charTimes = [1, 2, 3, 4, 5].map((n) => typing.times[typing.samples.indexOf(n)])
  if (charTimes.every((t) => t !== undefined)) {
    console.log('[verify] 打字机（自页面导航起算）：' + 'Token'.split('').map((c, i) => c + ' ' + charTimes[i] + 'ms').join(' · '))
  }
  if (typing.samples.some((n, i) => i > 0 && n < typing.samples[i - 1])) report('打字机字符数出现回退')
  if (!typing.samples.some((n) => n > 0 && n < 5)) report('没有观察到打字过程（字符数应从 0 逐步增加到 5）')
  if (typing.text !== 'Token') report('打字机结束后应为 Token，实际「' + typing.text + '」')
  if (typing.caret !== 0) report('打字机结束后光标未移除')
  // 打字过程中光标常亮；打完以后 亮→灭→亮→灭 再移除（闪两下），全程约 1.2 秒
  const withCaret = typing.samples.map((n, i) => ({ n, t: typing.times[i], caret: typing.carets[i] }))
  if (withCaret.some((sample) => sample.n > 0 && sample.n < 5 && sample.caret !== '1')) report('打字过程中光标应常亮')
  const tail = withCaret.filter((sample) => sample.n === 5)
  // 移除的那一刻可能还没轮到下一次采样，所以「移除」只在采到时出现；光标确实没了由上面的计数断言保证
  const blink = tail.map((sample) => (sample.caret === null ? '移除' : sample.caret)).filter((state, i, all) => i === 0 || state !== all[i - 1])
  const tailMs = tail.length ? tail[tail.length - 1].t - tail[0].t : 0
  console.log('[verify] 打字完成后光标：' + blink.join('→') + '，共 ' + tailMs + 'ms')
  if (blink.join('>') !== '1>0>1>0' && blink.join('>') !== '1>0>1>0>移除') {
    report('打字完成后光标应闪两下再消失（亮→灭→亮→灭→移除），实际：' + blink.join('→'))
  }
  if (tailMs < 1000 || tailMs > 1500) report('打字完成后光标闪烁时长应为 1.2 秒左右，实际 ' + tailMs + 'ms')
  if (moved) report('打字过程中标题尺寸或位置发生变化：' + JSON.stringify(typing.before) + ' → ' + JSON.stringify(typing.after))
  if ((await page.getByRole('heading', { level: 1, name: '算力 Token 贸易增量服务', exact: true }).count()) !== 1) {
    report('H1 的可访问名应为「算力 Token 贸易增量服务」')
  }

  // 减少动态效果：直接显示完整单词，不出光标
  const calm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const calmPage = await calm.newPage()
  await calmPage.goto(baseUrl, { waitUntil: 'load' })
  const calmState = await calmPage.evaluate(() => ({
    text: document.querySelector('[data-typewriter-live]').textContent,
    caret: document.querySelectorAll('[data-caret]').length,
    phase: document.querySelector('[data-typewriter]').getAttribute('data-phase'),
    pointerFx: document.documentElement.hasAttribute('data-pointer-fx'),
    aiBackdrop: Boolean(document.querySelector('[data-ai-backdrop]')),
  }))
  if (calmState.text !== 'Token' || calmState.caret !== 0 || calmState.phase !== 'done') {
    report('减少动态效果时应直接显示完整单词且无光标：' + JSON.stringify(calmState))
  }
  if (calmState.pointerFx) report('减少动态效果时不应启用鼠标交互动效')
  if (calmState.aiBackdrop) report('减少动态效果时不应挂载首屏 AI 背景阵图')
  await calm.close()

  // 预览图：打字中 + 完成后
  const previewDir = join(outDir, 'preview')
  mkdirSync(previewDir, { recursive: true })
  const shotPage = await context.newPage()
  await shotPage.goto(baseUrl, { waitUntil: 'load' })
  try {
    await shotPage.waitForFunction(
      () => {
        const el = document.querySelector('[data-typewriter-live]')
        const n = el ? el.textContent.length : 0
        return n >= 2 && n < 5
      },
      null,
      { timeout: 5000, polling: 20 },
    )
    await shotPage.locator('#hero-title').screenshot({ path: join(previewDir, 'type-mid.png') })
  } catch {
    report('未能截到打字过程中的画面')
  }
  await shotPage.waitForFunction(
    () => document.querySelector('[data-typewriter]')?.getAttribute('data-phase') === 'done',
    null,
    { timeout: 5000 },
  )
  await shotPage.locator('#hero-title').screenshot({ path: join(previewDir, 'type-done.png') })
  await shotPage.close()

  // ── 鼠标交互动效：只在有鼠标的设备上启用 ──
  const hasFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const hasPointerFx = () => document.documentElement.hasAttribute('data-pointer-fx')
  if (!(await page.evaluate(hasFinePointer))) report('桌面环境应报告 (hover: hover) and (pointer: fine)')
  if (!(await page.evaluate(hasPointerFx))) report('桌面环境应启用鼠标交互动效（html[data-pointer-fx]）')

  // 全站已移除首屏按钮、导航栏平台入口按钮与磁吸属性；验证普通按钮悬停稳重微抬起（无横向漂移）
  if ((await page.locator('[data-magnet]').count()) !== 0) report('页面上仍残留已删除的按钮磁吸属性 data-magnet')
  if ((await page.locator('#top .btn').count()) !== 0) report('首屏不应再显示「查看合作版本」「进入业务平台」按钮')
  if ((await page.locator('header').first().innerText()).includes('平台入口')) report('导航栏不应再显示「平台入口」按钮')
  if ((await page.locator('#top [data-hero-points] li').count()) !== 3) report('首屏应保留 3 枚要点胶囊')

  // 首屏三枚要点胶囊与右侧「当月闭环」浮卡双向联动（仅 PC 桌面端）
  const heroPill2 = page.locator('#top [data-hero-points] li').nth(1)
  const heroCycleStep2 = page.locator('#top [data-stack-card="cycle"] ol li').nth(1)
  const heroPill1 = page.locator('#top [data-hero-points] li').nth(0)
  const heroCycleStep1 = page.locator('#top [data-stack-card="cycle"] ol li').nth(0)
  await heroPill2.hover()
  await page.waitForTimeout(220)
  const linkedFromPill = await page.evaluate(() => ({
    pillActive: document.querySelectorAll('#top [data-hero-points] li')[1]?.getAttribute('data-active'),
    stepActive: document.querySelectorAll('#top [data-stack-card="cycle"] ol li')[1]?.getAttribute('data-active'),
    stageLinked: document.querySelector('[data-hero-stack]')?.getAttribute('data-linked-cycle'),
  }))
  if (linkedFromPill.pillActive !== 'true' || linkedFromPill.stepActive !== 'true' || linkedFromPill.stageLinked !== 'true') {
    report('悬停首屏胶囊时未联动点亮右侧「当月闭环」对应节点：' + JSON.stringify(linkedFromPill))
  }
  const step1Box = await heroCycleStep1.boundingBox()
  await page.mouse.move(step1Box.x + step1Box.width / 2, step1Box.y + step1Box.height / 2)
  await page.waitForTimeout(220)
  if ((await heroPill1.getAttribute('data-active')) !== 'true') {
    report('悬停右侧「当月闭环」节点时未反向联动点亮左栏对应胶囊')
  }
  await page.mouse.move(4, 300)
  await page.waitForTimeout(220)
  if ((await page.locator('#top [data-hero-points] li[data-active="true"]').count()) !== 0) {
    report('鼠标移开后首屏胶囊联动高亮未清除')
  }

  const planBtn = page.locator('#plans button.btn').first()
  await planBtn.scrollIntoViewIfNeeded()
  const planBtnBox = await planBtn.boundingBox()
  await page.mouse.move(planBtnBox.x + planBtnBox.width * 0.5, planBtnBox.y + planBtnBox.height / 2)
  await page.waitForTimeout(300)
  const btnTransform = await planBtn.evaluate((el) => getComputedStyle(el).transform)
  if (!btnTransform.startsWith('matrix(1, 0, 0, 1, 0, -')) {
    report('悬停按钮应仅轻柔垂直微抬且无横向飘移，实际：' + btnTransform)
  }
  await page.mouse.move(4, 300)
  await page.waitForTimeout(300)
  if ((await planBtn.evaluate((el) => getComputedStyle(el).transform)) !== 'none') report('鼠标移开后按钮没有复原')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(120)

  // 首屏大标题放大至 82px，划过「Token」字母轻跳，点击「Token」可重播打字机
  const titleFontSize = await page.locator('#hero-title').evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  if (Math.abs(titleFontSize - 82) > 0.5) report('桌面端首屏大标题字号应放大至 82px，实际 ' + titleFontSize + 'px')
  await page.locator('[data-typewriter]').hover()
  await page.waitForTimeout(150)
  const hop = await page.locator('[data-typewriter-live] span').first().evaluate((el) => getComputedStyle(el).animationName)
  if (hop === 'none') report('鼠标划过「Token」时字母没有动画')
  await page.locator('#hero-title').screenshot({ path: join(previewDir, 'hover-token.png') })
  await page.locator('[data-typewriter]').click()
  await page.waitForTimeout(180)
  const replayPhase = await page.locator('[data-typewriter]').getAttribute('data-phase')
  if (replayPhase !== 'typing' && replayPhase !== 'wait') report('点击「Token」未能重播打字机，当前阶段：' + replayPhase)
  await page.waitForFunction(
    () => document.querySelector('[data-typewriter]')?.getAttribute('data-phase') === 'done',
    null,
    { timeout: 4000 },
  )

  // 首屏 AI 探照灯背景与右侧立体堆叠卡片（仅 PC 桌面端）
  const backdrop = page.locator('#top [data-ai-backdrop]')
  if ((await backdrop.count()) !== 1) {
    report('桌面端应挂载首屏 AI 背景阵图')
  } else {
    const heroBox = await page.locator('#top').boundingBox()
    // 鼠标移入首屏留白区：光圈平滑亮起显露 AI Logo
    await page.mouse.move(heroBox.x + heroBox.width * 0.48, heroBox.y + heroBox.height * 0.36)
    await page.waitForTimeout(550)
    const lit = await backdrop.evaluate((el) => ({
      active: el.getAttribute('data-active'),
      alpha: parseFloat(el.style.getPropertyValue('--spot-a') || '0'),
    }))
    if (lit.active !== 'true' || lit.alpha < 0.7) {
      report('鼠标划过首屏时 AI 探照灯光圈未显露：' + JSON.stringify(lit))
    }
    await page.locator('#top').screenshot({ path: join(previewDir, 'hero-spotlight-light.png') })

    // 鼠标直接滑到大标题与按钮区域：验证柔边实底护盾彻底隔绝穿透，周围与小字空白区仍丝滑显露
    const titleBox = await page.locator('#hero-title').boundingBox()
    await page.mouse.move(titleBox.x + titleBox.width * 0.46, titleBox.y + titleBox.height * 0.45)
    await page.waitForTimeout(550)
    await page.locator('#top').screenshot({ path: join(previewDir, 'hero-title-shield.png') })

    // 鼠标移出首屏：光圈消散归白
    await page.mouse.move(heroBox.x + 12, heroBox.y + heroBox.height + 60)
    await page.waitForTimeout(750)
    const faded = await backdrop.evaluate((el) => ({
      active: el.getAttribute('data-active'),
      alpha: parseFloat(el.style.getPropertyValue('--spot-a') || '0'),
    }))
    if (faded.active !== 'false' || faded.alpha > 0.02) {
      report('鼠标移出首屏后 AI 探照灯光圈未回归纯白：' + JSON.stringify(faded))
    }
  }

  // 右侧全白三卡斜对角微倾叠放 + 文字零遮挡 + 悬停摆正让位 + 点击「多模型聚合」重播扫光彩蛋
  const modelsCard = page.locator('[data-stack-card="models"]')
  const primaryCard = page.locator('[data-stack-card="primary"]')
  const cycleCard = page.locator('[data-stack-card="cycle"]')
  const modelsBox = await modelsCard.boundingBox()
  const primaryBox = await primaryCard.boundingBox()
  const cycleBox = await cycleCard.boundingBox()
  const primaryTitleBox = await primaryCard.locator('p').first().boundingBox()
  const lastRowBox = await primaryCard.locator('li').last().boundingBox()
  if (!(modelsBox.x > primaryBox.x + 20 && cycleBox.x < primaryBox.x)) {
    report('桌面端三张卡片应呈右上「多模型聚合」+ 居中主卡 + 左下「当月闭环」斜对角错位排布')
  }
  if (!(modelsBox.y + modelsBox.height > primaryBox.y && cycleBox.y < primaryBox.y + primaryBox.height)) {
    report('桌面端右上与左下浮卡应轻度叠压于居中主卡边角前方')
  }
  if (primaryTitleBox.x + primaryTitleBox.width > modelsBox.x - 4 && primaryTitleBox.y < modelsBox.y + modelsBox.height) {
    report('右上浮卡遮挡了主卡标题「三个版本」')
  }
  if (lastRowBox.y + lastRowBox.height > cycleBox.y - 4) report('左下浮卡遮挡了主卡最后一行文案')

  const premiumLinkBox = await primaryCard.locator('a[href="#plan-premium"]').boundingBox()
  await page.mouse.move(premiumLinkBox.x + premiumLinkBox.width * 0.5, premiumLinkBox.y + premiumLinkBox.height * 0.5)
  await page.waitForTimeout(450)
  if ((await page.locator('[data-hero-stack]').getAttribute('data-hover')) !== 'primary') {
    report('悬停主卡时未进入主卡聚焦与双翼让位态')
  }
  await page.locator('#top').screenshot({ path: join(previewDir, 'hero-stack-hover-primary.png') })

  const modelsHoverBox = await modelsCard.boundingBox()
  await page.mouse.move(modelsHoverBox.x + modelsHoverBox.width * 0.5, modelsHoverBox.y + modelsHoverBox.height * 0.5)
  await page.waitForTimeout(450)
  if ((await page.locator('[data-hero-stack]').getAttribute('data-hover')) !== 'models') {
    report('悬停右上「多模型聚合」浮卡时未进入聚焦摆正态')
  }
  await page.locator('#top').screenshot({ path: join(previewDir, 'hero-stack-hover-models.png') })

  // 点击右上「多模型聚合」浮卡：触发首屏背景柔光重扫彩蛋
  await page.mouse.click(modelsHoverBox.x + modelsHoverBox.width * 0.5, modelsHoverBox.y + modelsHoverBox.height * 0.5)
  await page.waitForTimeout(260)
  const replayed = await backdrop.getAttribute('data-sweeping')
  if (replayed !== 'true') report('点击「多模型聚合」浮卡后未触发首屏柔光巡回扫屏')

  const cycleHoverBox = await cycleCard.boundingBox()
  await page.mouse.move(cycleHoverBox.x + cycleHoverBox.width * 0.55, cycleHoverBox.y + cycleHoverBox.height * 0.5)
  await page.waitForTimeout(450)
  if ((await page.locator('[data-hero-stack]').getAttribute('data-hover')) !== 'cycle') {
    report('悬停左下「当月闭环」浮卡时未进入聚焦摆正态')
  }
  await page.locator('#top').screenshot({ path: join(previewDir, 'hero-stack-hover-cycle.png') })
  if ((await page.locator('#plan-premium').count()) !== 1) report('缺少 #plan-premium 锚点目标')

  // 导航指示条：悬停时滑到该菜单项，移开后回到当前板块（页首没有当前板块时收起）
  const barUnder = (index) =>
    page.evaluate((i) => {
      const link = document.querySelectorAll('header nav a')[i]
      const bar = document.querySelector('header nav > span')
      const rect = bar.getBoundingClientRect()
      return {
        shown: bar.getAttribute('data-shown'),
        left: Math.round(rect.left),
        width: Math.round(rect.width),
        wantLeft: Math.round(link.getBoundingClientRect().left + 12),
        wantWidth: Math.round(link.getBoundingClientRect().width - 24),
      }
    }, index)
  await page.locator('header nav a').nth(1).hover()
  await page.waitForTimeout(450)
  const bar = await barUnder(1)
  if (bar.shown !== 'true' || Math.abs(bar.left - bar.wantLeft) > 1 || Math.abs(bar.width - bar.wantWidth) > 1) {
    report('导航指示条没有停在悬停的菜单项下：' + JSON.stringify(bar))
  }
  await page.locator('header').first().screenshot({ path: join(previewDir, 'hover-nav.png') })
  await page.mouse.move(4, 300)
  await page.waitForTimeout(450)
  const current = await page.locator('header nav a[aria-current="true"]').count()
  if ((await page.locator('header nav > span').getAttribute('data-shown')) !== (current ? 'true' : 'false')) {
    report('鼠标移开后导航指示条没有回到当前板块')
  }

  // 链路药丸与概念卡联动
  const only = (flags, index) => flags.every((flag, i) => flag === (i === index))
  const activeFlags = () =>
    page.evaluate(() => ({
      cards: [...document.querySelectorAll('#basics ul > li')].map((li) => li.hasAttribute('data-active')),
      pills: [...document.querySelectorAll('#basics ol > li')].map((li) => li.hasAttribute('data-active')),
    }))
  await page.locator('#basics ol > li').nth(1).hover()
  await page.waitForTimeout(350)
  const byPill = await activeFlags()
  if (!only(byPill.cards, 1) || !only(byPill.pills, 1)) report('悬停第 2 个药丸时应只有第 2 张概念卡高亮：' + JSON.stringify(byPill))
  await page.locator('#basics ul > li').first().hover()
  await page.waitForTimeout(350)
  const byCard = await activeFlags()
  if (!only(byCard.cards, 0) || !only(byCard.pills, 0)) report('悬停第 1 张概念卡时应只有第 1 个药丸高亮：' + JSON.stringify(byCard))

  // 卡片聚光：鼠标所在位置写入坐标，表面与边框光晕出现；卡片尺寸不变
  const card = page.locator('#basics ul > li').first()
  const cardSize = await card.boundingBox()
  const glow = await card.evaluate((el) => ({
    mx: el.style.getPropertyValue('--mx'),
    my: el.style.getPropertyValue('--my'),
    surface: getComputedStyle(el, '::before').opacity,
    border: getComputedStyle(el, '::after').opacity,
  }))
  if (!glow.mx || !glow.my || glow.surface !== '1' || glow.border !== '1') report('悬停概念卡时没有出现聚光：' + JSON.stringify(glow))
  const cardSizeAfter = await card.boundingBox()
  if (Math.abs(cardSize.width - cardSizeAfter.width) > 1 || Math.abs(cardSize.height - cardSizeAfter.height) > 1) {
    report('悬停改变了概念卡尺寸')
  }
  await page.locator('#basics').screenshot({ path: join(previewDir, 'hover-basics.png') })
  await page.mouse.move(4, 300)
  await page.waitForTimeout(350)
  const linked = await activeFlags()
  if (linked.cards.some(Boolean) || linked.pills.some(Boolean)) report('鼠标移开后链路联动高亮没有清除')
  if ((await card.evaluate((el) => getComputedStyle(el, '::before').opacity)) !== '0') report('鼠标移开后聚光没有消失')

  // 合作流程：悬停某一步，蓝线缩回到该步
  const step = page.locator('#process ol > li').nth(2)
  await step.hover()
  await page.waitForTimeout(500)
  const dim = await step.evaluate((el) => getComputedStyle(el, '::after').transform)
  if (dim !== 'matrix(1, 0, 0, 1, 0, 0)') report('悬停流程第 3 步时进度线没有缩回到该步：' + dim)
  await page.locator('#process ol').screenshot({ path: join(previewDir, 'hover-process.png') })
  await page.mouse.move(4, 300)
  await page.waitForTimeout(500)
  const dimGone = await step.evaluate((el) => getComputedStyle(el, '::after').transform)
  if (dimGone !== 'matrix(0, 0, 0, 1, 0, 0)') report('鼠标移开后流程进度线没有恢复：' + dimGone)

  // 触屏设备：不启用鼠标交互动效，点按后不残留悬停态
  const touch = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
  const touchPage = await touch.newPage()
  await touchPage.goto(baseUrl, { waitUntil: 'load' })
  if (await touchPage.evaluate(hasFinePointer)) {
    report('触屏模拟没有改变 hover / pointer 媒体特性，无法验证手机端')
  } else {
    if (await touchPage.evaluate(hasPointerFx)) report('触屏设备不应启用鼠标交互动效')
    if ((await touchPage.locator('[data-ai-backdrop]').count()) !== 0) report('手机触屏设备不应挂载首屏 AI 背景阵图')
    const mPrimary = await touchPage.locator('[data-stack-card="primary"]').boundingBox()
    const mCycle = await touchPage.locator('[data-stack-card="cycle"]').boundingBox()
    const mModels = await touchPage.locator('[data-stack-card="models"]').boundingBox()
    if (
      Math.abs(mPrimary.width - mCycle.width) > 2 ||
      Math.abs(mPrimary.width - mModels.width) > 2 ||
      mCycle.y < mPrimary.y + mPrimary.height + 8 ||
      mModels.y < mCycle.y + mCycle.height + 8
    ) {
      report('手机端首屏三张卡片应按主卡→闭环→多模型顺序等宽单列平铺且无重叠')
    }
    const touchCard = touchPage.locator('#basics [data-glow]').first()
    await touchCard.scrollIntoViewIfNeeded()
    await touchPage.waitForTimeout(750)
    await touchCard.tap()
    const lifted = await touchCard.evaluate((el) => getComputedStyle(el).transform)
    if (lifted !== 'none') report('触屏点按后卡片残留悬停位移：' + lifted)
    if (await touchPage.locator('#basics [data-active]').count()) report('触屏点按后不应出现链路联动高亮')
    if ((await touchCard.evaluate((el) => getComputedStyle(el, '::before').opacity)) !== '0') report('触屏点按后不应出现聚光')
    // 手机触屏点击准入门槛 Todo：勾选与取消勾选均应触发随机 AI 图标跳出彩蛋，且零横向溢出
    const mTodo = touchPage.locator('#requirements label').first()
    await mTodo.scrollIntoViewIfNeeded()
    await mTodo.tap()
    if ((await touchPage.locator('[data-todo-pop="check"]').count()) < 1) report('手机端勾选准入门槛 Todo 未触发 AI 图标彩蛋')
    await touchPage.waitForTimeout(120)
    await mTodo.tap()
    if ((await touchPage.locator('[data-todo-pop="uncheck"]').count()) < 1) report('手机端取消勾选准入门槛 Todo 未触发 AI 图标彩蛋')
    // 手机端压轴结语截屏检查语义三行居中效果
    await touchPage.locator('#closing').scrollIntoViewIfNeeded()
    await touchPage.waitForTimeout(550)
    await touchPage.locator('#closing').screenshot({ path: join(previewDir, 'closing-mobile-light.png') })
    const mOverflow = await touchPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    if (mOverflow) report('手机端触发 Todo 彩蛋时导致页面横向溢出')
    await touchPage.waitForTimeout(900)
    if ((await touchPage.locator('[data-todo-pop]').count()) !== 0) report('手机端 Todo AI 图标彩蛋结束后未自动清理')
  }
  await touch.close()

  // ── 导航栏品牌区：只有标记 +「算力 Token」 ──
  if ((await page.locator('header').first().innerText()).includes('贸易增量服务')) report('导航栏仍显示副名「贸易增量服务」')
  if ((await page.locator('header a[href="#top"] > span').count()) !== 2) report('导航栏品牌链接应只有标记和名称两个子元素')
  if ((await page.getByRole('link', { name: '算力 Token · 贸易增量服务', exact: true }).count()) !== 1) {
    report('品牌链接的可访问名应为「算力 Token · 贸易增量服务」')
  }

  // ── 隐藏的板块：不在 DOM，刷新后也不在 ──
  const hiddenSelector = '#chain, #models, #deliverables, #addons'
  if (await page.locator(hiddenSelector).count()) report('应隐藏的板块仍在页面上')
  const navText = await page.locator('header').first().innerText()
  const footerText = await page.locator('footer').first().innerText()
  for (const label of ['业务模式', '交付成果', '增值服务']) {
    if (navText.includes(label)) report('导航仍显示已隐藏的板块：' + label)
    if (footerText.includes(label)) report('页脚仍显示已隐藏的板块：' + label)
  }
  const footerCheck = await page.locator('footer').first().evaluate((footer) => {
    const brand = footer.querySelector('[data-footer-brand]')
    const links = Array.from(footer.querySelectorAll('nav a[href^="#"]'))
    const broken = links
      .map((a) => a.getAttribute('href').slice(1))
      .filter((id) => !document.getElementById(id))
    return {
      brandTag: brand ? brand.tagName : '',
      brandChildren: brand ? brand.children.length : 0,
      brandText: brand ? brand.textContent.trim() : '',
      linkCount: links.length,
      broken,
    }
  })
  if (footerCheck.brandTag !== 'BUTTON' || footerCheck.brandChildren !== 2 || footerCheck.brandText !== '算力 Token') {
    report('页脚品牌 Logo 应为彩蛋按钮且视觉与导航栏一致（标记 + 算力 Token），实际：' + JSON.stringify(footerCheck))
  }
  if (footerCheck.linkCount < 5 || footerCheck.broken.length > 0) {
    report('页脚导航应全部指向现存板块且无失效锚点：' + JSON.stringify(footerCheck))
  }
  const footerBrand = page.locator('footer [data-footer-brand]')
  const footerSpinner = page.locator('footer [data-footer-spinner]')
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await page.waitForTimeout(150)
  await footerBrand.hover()
  await page.waitForTimeout(250)
  // 去掉页脚 Logo 悬停倾斜特效
  if ((await footerSpinner.evaluate((el) => getComputedStyle(el).transform)) !== 'none') {
    report('页脚 Logo 悬停时不应再倾斜')
  }
  // 单击页脚 Logo：不滚回顶部、开始旋转，并随机蹦出 3~4 个 AI 图标彩蛋
  const scrollBefore = await page.evaluate(() => window.scrollY)
  await footerBrand.click()
  await page.waitForTimeout(160)
  const singleSpin = await footerSpinner.evaluate((el) => ({
    spinning: el.getAttribute('data-spinning'),
    transform: getComputedStyle(el).transform,
  }))
  const footerPopCount = await page.locator('[data-footer-pop]').count()
  const scrollAfter = await page.evaluate(() => window.scrollY)
  if (singleSpin.spinning !== 'true' || singleSpin.transform === 'none') {
    report('点击页脚 Logo 后未开始旋转：' + JSON.stringify(singleSpin))
  }
  if (footerPopCount < 3 || footerPopCount > 4) {
    report(`单击页脚 Logo 应随机蹦出 3~4 枚 AI 图标彩蛋，实际 ${footerPopCount} 枚`)
  }
  if (Math.abs(scrollAfter - scrollBefore) > 5) {
    report(`点击页脚 Logo 不应跳转回首屏，滚动位置变化：${scrollBefore} → ${scrollAfter}`)
  }
  // 连续快速点击加速：触发高速 Turbo 青蓝光晕并叠加更多 AI 图标，停手后自动减速归正回 0°
  for (let i = 0; i < 4; i += 1) {
    await footerBrand.click()
    await page.waitForTimeout(60)
  }
  const turboState = await footerSpinner.evaluate((el) => ({
    glow: parseFloat(el.style.getPropertyValue('--spin-glow') || '0'),
    pops: document.querySelectorAll('[data-footer-pop]').length,
  }))
  if (turboState.glow <= 0 || turboState.pops < 8) {
    report('连续狂点页脚 Logo 未触发高速加速光晕或叠加彩蛋：' + JSON.stringify(turboState))
  }
  await page.waitForFunction(
    () => document.querySelector('[data-footer-spinner]')?.getAttribute('data-spinning') === 'false',
    null,
    { timeout: 6000 },
  )
  const settledTransform = await footerSpinner.evaluate((el) => getComputedStyle(el).transform)
  if (settledTransform !== 'none') {
    report('页脚 Logo 停止旋转后未归正回 0°：' + settledTransform)
  }
  await page.waitForTimeout(600)
  if ((await page.locator('[data-footer-pop]').count()) !== 0) {
    report('页脚 Logo 彩蛋动画结束后未自动清理')
  }

  // ── 首屏卡片：三个版本一览 + 当月闭环，不再出现「三条收入路径」 ──
  const heroText = await page.locator('#top').innerText()
  if (heroText.includes('三条收入路径')) report('首屏不应再显示「三条收入路径」')
  for (const word of ['三个版本', '当月闭环']) {
    if (!heroText.includes(word)) report('首屏卡片缺少「' + word + '」')
  }

  // ── 合作版本：三个版本，交付内容用一句话继承上一档，只列自己新增的，不出现费率 ──
  const plansText = await page.locator('#plans').innerText()
  if ((await page.locator('#plans-title').innerText()) !== 'Token 与 API 产品介绍') report('合作版本标题应为「Token 与 API 产品介绍」')
  for (const word of ['普通版', '高端定制', '特殊定制']) {
    if (!plansText.includes(word)) report('合作版本缺少「' + word + '」')
  }
  for (const word of ['%', '服务费率', '赠送', '百']) {
    if (plansText.includes(word)) report('合作版本里仍出现「' + word + '」')
  }
  const versionCounts = await page.locator('#plans [data-version]').evaluateAll((cards) =>
    cards.map((card) => ({ items: card.querySelectorAll('li').length, checks: card.querySelectorAll('li svg').length })),
  )
  if (JSON.stringify(versionCounts.map((v) => v.items)) !== JSON.stringify([4, 9, 5])) {
    report('三个版本的交付内容行数应为 4、9、5，实际 ' + JSON.stringify(versionCounts.map((v) => v.items)))
  }
  for (const word of ['普通版的全部内容', '高端定制的全部内容']) {
    if (!plansText.includes(word)) report('合作版本缺少「' + word + '」')
  }
  if (versionCounts.some((v) => v.items !== v.checks)) report('交付内容每项前面都应有一个对勾图标')
  const desktopTops = await page.locator('#plans [data-version]').evaluateAll((cards) => cards.map((card) => card.offsetTop))
  if (desktopTops.length !== 3 || !(desktopTops[0] < desktopTops[1] && desktopTops[1] < desktopTops[2])) report('三个版本应竖着排成三行')

  // 交付内容详情：默认收起，按钮展开
  const details = page.locator('#plans-details')
  if (await details.isVisible()) report('交付内容详情默认应收起')
  await page.getByRole('button', { name: '查看交付内容详情' }).click()
  const detailsText = await details.innerText()
  for (const word of ['进项与销项均为算力服务发票及合同', '上下游企业支持指定要求', '销技术开发']) {
    if (!detailsText.includes(word)) report('交付内容详情缺少「' + word + '」')
  }
  await page.getByRole('button', { name: '收起交付内容详情' }).click()
  if (await details.isVisible()) report('再点一次后交付内容详情应收起')

  // ── Token 是什么：内容齐全，且在合作版本之前 ──
  const basicsText = await page.locator('#basics').innerText()
  const basicsWords = ['核心结论', '服务器', '算力', '模型', 'Token', '智能体', 'MaaS', '货车', '汽油', '司机', '运费', '自动配送线路', '运输公司']
  for (const word of basicsWords) {
    if (!basicsText.includes(word)) report('「Token 是什么」缺少「' + word + '」')
  }
  const basicsFirst = await page.evaluate(() => {
    const basics = document.getElementById('basics')
    const plans = document.getElementById('plans')
    return Boolean(basics && plans && basics.compareDocumentPosition(plans) & Node.DOCUMENT_POSITION_FOLLOWING)
  })
  if (!basicsFirst) report('「Token 是什么」应位于「合作版本」之前')

  // ── 介绍视频：构建产物里有文件 ──
  const videoSource = join(root, 'src', 'assets', 'video', 'intro.mp4')
  const outRoot = join(root, single ? 'dist-single' : 'dist')
  if (existsSync(videoSource)) {
    // 单文件版的视频放在输出根目录，普通构建在 assets/ 里
    const mp4 = [join(outRoot, 'assets'), outRoot].flatMap((dir) =>
      existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith('.mp4')).map((name) => join(dir, name)) : [],
    )
    if (mp4.length !== 1) report('构建产物里应恰好有一个介绍视频文件，实际 ' + mp4.length + ' 个')
    else if (statSync(mp4[0]).size !== statSync(videoSource).size) report('构建产物里的介绍视频与源文件大小不一致')
    if (single && statSync(join(outRoot, 'index.html')).size > 5_000_000) report('单文件版不应把视频内联进 HTML')
  } else if (await page.locator('#video').count()) {
    report('没有视频文件时不应显示介绍视频区域')
  }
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

  // 主题切换与记忆（顺便采集深色首屏探照灯与深色压轴结语预览图）
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(150)
  await page.getByRole('button', { name: '切换到深色模式' }).click()
  if ((await page.getAttribute('html', 'data-theme')) !== 'dark') report('主题切换后未变为深色')
  const darkHeroBox = await page.locator('#top').boundingBox()
  await page.mouse.move(darkHeroBox.x + darkHeroBox.width * 0.45, darkHeroBox.y + darkHeroBox.height * 0.42)
  await page.waitForTimeout(600)
  await page.locator('#top').screenshot({ path: join(previewDir, 'hero-spotlight-dark.png') })
  await page.locator('#closing').scrollIntoViewIfNeeded()
  await page.waitForTimeout(450)
  await page.locator('#closing').screenshot({ path: join(previewDir, 'closing-dark.png') })
  await page.reload({ waitUntil: 'load' })
  if ((await page.getAttribute('html', 'data-theme')) !== 'dark') report('刷新后主题未保持')
  await page.getByRole('button', { name: '切换到浅色模式' }).click()

  // 业务平台入口已彻底删除；压轴结语独立纯白底位于页末
  if ((await page.locator('#platforms').count()) !== 0) report('业务平台入口板块 #platforms 仍存在于页面')
  const fullHtml = await page.content()
  for (const removed of ['业务平台入口', '进入业务平台', '查看合作版本', '平台入口', 'ylrzcloud.com']) {
    if (fullHtml.includes(removed)) report('页面源码中仍残留已删除内容：' + removed)
  }
  const closingEl = page.locator('#closing')
  await closingEl.scrollIntoViewIfNeeded()
  await page.waitForTimeout(450)
  const closingInfo = await closingEl.evaluate((el) => {
    const main = document.getElementById('main')
    const headline = el.querySelector('#closing-title')
    return {
      text: el.innerText,
      bg: getComputedStyle(el).backgroundColor,
      bodyBg: getComputedStyle(document.body).backgroundColor,
      isLastInMain: main?.lastElementChild === el,
      fontSize: headline ? parseFloat(getComputedStyle(headline).fontSize) : 0,
    }
  })
  if (!closingInfo.isLastInMain) report('压轴结语 #closing 应位于主内容区最末（Footer 之前）')
  if (closingInfo.bg !== closingInfo.bodyBg) report(`压轴结语背景应为纯白浅色底，实际 ${closingInfo.bg} vs ${closingInfo.bodyBg}`)
  if (Math.abs(closingInfo.fontSize - 44) > 0.5) report(`桌面端压轴结语主宣言字号应为 44px，实际 ${closingInfo.fontSize}px`)
  for (const phrase of ['携手推进数字化业务建设', '以 AI 与软件技术为基础', '助力企业构建可持续的数字化业务能力', '流程清晰']) {
    if (!closingInfo.text.includes(phrase)) report('压轴结语缺少文案：' + phrase)
  }
  await closingEl.screenshot({ path: join(previewDir, 'closing-light.png') })

  // 压轴结语 PC 端 AI 探照灯 + 中央文字羽化避让验证
  const closingBackdrop = page.locator('#closing [data-ai-backdrop]')
  if ((await closingBackdrop.count()) !== 1) {
    report('桌面端压轴结语应挂载 AI 探照灯背景阵图')
  } else {
    const closingBox = await closingEl.boundingBox()
    await page.mouse.move(closingBox.x + closingBox.width * 0.14, closingBox.y + closingBox.height * 0.48)
    await page.waitForTimeout(550)
    const closingLit = await closingBackdrop.evaluate((el) => ({
      active: el.getAttribute('data-active'),
      alpha: parseFloat(el.style.getPropertyValue('--spot-a') || '0'),
      feathered: Boolean(el.querySelector('[data-feather="true"]')),
    }))
    if (closingLit.active !== 'true' || closingLit.alpha < 0.7 || !closingLit.feathered) {
      report('鼠标划过压轴结语空白区时 AI 探照灯或文字羽化避让未生效：' + JSON.stringify(closingLit))
    }
    await closingEl.screenshot({ path: join(previewDir, 'closing-spotlight-light.png') })
    await page.mouse.move(closingBox.x + 8, closingBox.y - 40)
    await page.waitForTimeout(750)
    const closingFaded = await closingBackdrop.evaluate((el) => el.getAttribute('data-active'))
    if (closingFaded !== 'false') report('鼠标移出压轴结语后 AI 探照灯光圈未回归纯白')
  }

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

  // 介绍视频：能读取元数据，下载得到同一个文件
  if (existsSync(videoSource)) {
    const player = page.locator('#video video')
    await player.evaluate((el) =>
      new Promise((done) => (el.readyState >= 1 ? done() : el.addEventListener('loadedmetadata', done, { once: true }))),
    )
    const meta = await player.evaluate((el) => ({ duration: el.duration, width: el.videoWidth, height: el.videoHeight }))
    if (!(meta.duration > 300 && meta.duration < 360)) report('介绍视频时长异常：' + meta.duration)
    if (meta.width !== 960 || meta.height !== 540) report('介绍视频尺寸异常：' + meta.width + '×' + meta.height)
    if (!single) {
      // Chrome 偶尔会在大文件传到几百 KB 时自己中断下载（与页面无关，本机验证时偶发），所以失败后重试
      let path
      let suggested
      for (let attempt = 1; attempt <= 3 && !path; attempt++) {
        const [download] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.getByRole('link', { name: '下载视频' }).click()])
        suggested = download.suggestedFilename()
        try {
          path = await download.path()
        } catch {
          if (attempt < 3) await page.waitForTimeout(500)
        }
      }
      if (suggested !== '介绍视频.mp4') report('视频下载文件名应为 介绍视频.mp4，实际 ' + suggested)
      if (!path || sha(readFileSync(path)) !== sha(readFileSync(videoSource))) report('下载的视频与源文件不一致')
    }
  }

  // 发票放大
  await page.getByRole('button', { name: /放大查看/ }).click()
  if (!(await page.locator('dialog[open]').count())) report('发票放大弹层未打开')
  await page.keyboard.press('Escape')
  if (await page.locator('dialog[open]').count()) report('发票放大弹层按 Esc 未关闭')

  // 准入清单：勾选与取消勾选均触发随机 AI Logo 彩蛋 + 13 项满选触发庆祝彩蛋 + 刷新记忆与重置
  const todoBoxes = page.locator('#requirements input[type="checkbox"]')
  const first = todoBoxes.first()
  await first.scrollIntoViewIfNeeded()
  await first.check()
  if ((await page.locator('[data-todo-pop="check"]').count()) < 1) report('桌面端勾选准入门槛 Todo 未触发 AI 图标彩蛋')
  await page.waitForTimeout(220)
  await page.locator('#requirements').screenshot({ path: join(previewDir, 'todo-ai-pop.png') })
  if (!(await page.locator('#requirements').innerText()).includes('已准备 1 / 13 项')) report('清单进度未更新')
  await page.reload({ waitUntil: 'load' })
  if (!(await page.locator('#requirements input[type="checkbox"]').first().isChecked())) report('清单勾选刷新后未保留')
  // 取消勾选也触发彩蛋
  await page.locator('#requirements input[type="checkbox"]').first().uncheck()
  if ((await page.locator('[data-todo-pop="uncheck"]').count()) < 1) report('桌面端取消勾选准入门槛 Todo 未触发 AI 图标彩蛋')
  // 依次勾满全部 13 项：触发 6 枚 AI 图标扇形迷你庆祝
  const allTodos = page.locator('#requirements input[type="checkbox"]')
  for (let i = 0; i < 13; i += 1) await allTodos.nth(i).check()
  await page.waitForTimeout(260)
  if ((await page.locator('[data-todo-celebrate] > span').count()) !== 6) report('全部勾满 13 项准入材料后未触发 6 枚 AI 图标庆祝彩蛋')
  await page.locator('#requirements').screenshot({ path: join(previewDir, 'todo-ai-celebrate.png') })
  await page.waitForTimeout(1200)
  if ((await page.locator('[data-todo-celebrate]').count()) !== 0) report('全选庆祝彩蛋结束后未自动清理')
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
  const mobileTops = await mpage.locator('#plans [data-version]').evaluateAll((cards) => cards.map((card) => card.offsetTop))
  if (mobileTops.length !== 3 || !(mobileTops[0] < mobileTops[1] && mobileTops[1] < mobileTops[2])) report('手机上三个版本应竖着排成三行')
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
