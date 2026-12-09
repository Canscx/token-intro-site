// 字体子集化：把 Noto Sans SC 可变字体裁成「页面实际用到的字」，并裁剪 Geist / Geist Mono。
// 源字体在 scripts/fonts-src/（Noto Sans SC，约 17MB）与 node_modules/geist。
// 用法：pnpm fonts      （文案改动后重新运行；字符集没变时会直接跳过）
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import subsetFont from 'subset-font'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(root, 'scripts', 'fonts-src')
const outDir = join(root, 'src', 'assets', 'fonts')
const manifestPath = join(outDir, 'subset-manifest.json')

const BASE =
  Array.from({ length: 0x7e - 0x20 + 1 }, (_, i) => String.fromCharCode(0x20 + i)).join('') +
  '，。、；：？！（）「」《》“”‘’—…·｜×→←↑↓％℃°±≈≤≥'

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, acc)
    else acc.push(path)
  }
  return acc
}

function collectChars() {
  const files = [
    ...walk(join(root, 'src')).filter((f) => /\.(tsx?|css)$/.test(f) && !f.includes(`${sep}assets${sep}`)),
    join(root, 'index.html'),
  ].filter(existsSync)
  const text = files.map((f) => readFileSync(f, 'utf8')).join('\n')
  const chars = [...new Set(BASE + text)].filter((c) => c >= ' ' && c !== '\u007f').sort()
  return chars.join('')
}

const chars = collectChars()
const hash = createHash('sha1').update(chars).digest('hex')
const notoSrc = join(srcDir, 'NotoSansSC-VF.ttf')
const notoOut = join(outDir, 'NotoSansSC-subset.woff2')
const geistSrc = join(root, 'node_modules', 'geist', 'dist', 'fonts', 'geist-sans', 'Geist-Variable.ttf')
const monoSrc = join(root, 'node_modules', 'geist', 'dist', 'fonts', 'geist-mono', 'GeistMono-Variable.ttf')
const geistOut = join(outDir, 'Geist-Variable.woff2')
const monoOut = join(outDir, 'GeistMono-Variable.woff2')

mkdirSync(outDir, { recursive: true })

if (!existsSync(notoSrc)) {
  // 源字体不进仓库：需要重新裁剪时自动下载
  console.log('[fonts] 正在下载 Noto Sans SC 源字体（约 17MB）…')
  try {
    const response = await fetch('https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf')
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    mkdirSync(srcDir, { recursive: true })
    writeFileSync(notoSrc, Buffer.from(await response.arrayBuffer()))
  } catch (error) {
    console.warn(`[fonts] 源字体下载失败（${error.message}），沿用已有字体子集。`)
    process.exit(0)
  }
}

let manifest = null
if (existsSync(manifestPath)) {
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  } catch {
    manifest = null
  }
}
if (manifest?.hash === hash && existsSync(notoOut) && existsSync(geistOut) && existsSync(monoOut)) {
  console.log(`[fonts] 字符集未变化（${manifest.count} 个字符），跳过。`)
  process.exit(0)
}

const started = Date.now()
const noto = await subsetFont(readFileSync(notoSrc), chars, { targetFormat: 'woff2' })
writeFileSync(notoOut, noto)

const latin = [...chars].filter((c) => c.codePointAt(0) <= 0x24f).join('')
for (const [src, out, label] of [
  [geistSrc, geistOut, 'Geist'],
  [monoSrc, monoOut, 'Geist Mono'],
]) {
  if (!existsSync(src)) {
    console.warn(`[fonts] 缺少 ${label} 源字体（请先 pnpm install），保留已有文件。`)
    continue
  }
  writeFileSync(out, await subsetFont(readFileSync(src), latin, { targetFormat: 'woff2' }))
}

for (const [name, out] of [
  ['OFL-NotoSansSC.txt', join(outDir, 'OFL-NotoSansSC.txt')],
  ['OFL-Geist.txt', join(outDir, 'OFL-Geist.txt')],
]) {
  const src = join(srcDir, name)
  if (existsSync(src)) copyFileSync(src, out)
}

const kb = (n) => `${(n / 1024).toFixed(0)} KB`
writeFileSync(
  manifestPath,
  `${JSON.stringify({ hash, count: [...chars].length, chars, generatedAt: new Date().toISOString() }, null, 0)}\n`,
)
console.log(
  `[fonts] 已裁剪 ${[...chars].length} 个字符：Noto Sans SC ${kb(noto.length)}，Geist ${kb(statSync(geistOut).size)}，Geist Mono ${kb(statSync(monoOut).size)}（${Date.now() - started} ms）`,
)
