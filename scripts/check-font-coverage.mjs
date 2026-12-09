// 字体覆盖检查：页面文案里出现子集之外的汉字或标点时报错，提示重新裁剪。
// 用法：pnpm check
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manifestPath = join(root, 'src', 'assets', 'fonts', 'subset-manifest.json')
if (!existsSync(manifestPath)) {
  console.error('[font-check] 没有字体子集，请先运行 pnpm fonts')
  process.exit(1)
}
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
const included = new Set(manifest.chars)

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, acc)
    else acc.push(path)
  }
  return acc
}

const files = [
  ...walk(join(root, 'src', 'content')),
  ...walk(join(root, 'src', 'components')),
  join(root, 'index.html'),
].filter((f) => /\.(tsx?|html)$/.test(f) && existsSync(f))

const text = files.map((f) => readFileSync(f, 'utf8')).join('\n')
const missing = [...new Set([...text])].filter(
  (c) => c.codePointAt(0) > 0x7f && c.trim() && !included.has(c),
)

if (missing.length) {
  console.error(`[font-check] 字体子集缺少 ${missing.length} 个字符：${missing.join('')}`)
  console.error('[font-check] 请运行 pnpm fonts 重新裁剪')
  process.exit(1)
}
console.log(`[font-check] 页面文案全部在字体子集内（子集共 ${manifest.count} 个字符）。`)
