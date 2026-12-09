// 内容校验：
// 1) 准入门槛逐条与 文档或文件/准入门槛.txt 比对（文字一字不差）；
// 2) 扫描源码与构建产物，确认没有泄漏 主题.txt 里的账号、密码、手机号。
// 用法：pnpm check
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const problems = []

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, acc)
    else acc.push(path)
  }
  return acc
}

// 原始资料不进仓库：没有 文档或文件 时跳过（只保留字体覆盖检查）
const sourcePath = join(root, '文档或文件', '准入门槛.txt')
if (!existsSync(sourcePath)) {
  console.log('[check] 未找到 文档或文件/准入门槛.txt，跳过门槛比对与凭据扫描。')
  process.exit(0)
}

// ── 1) 准入门槛 ──
const source = readFileSync(sourcePath, 'utf8')
const target = readFileSync(join(root, 'src', 'content', 'requirements.ts'), 'utf8')
let itemCount = 0
for (const raw of source.split(/\r?\n/)) {
  const line = raw.trim()
  if (!line) continue
  const numbered = /^(\d+)[.、]\s*(.+)$/.exec(line)
  let text = line
  if (numbered) {
    itemCount += 1
    text = numbered[2]
  } else {
    text = line.replace(/^[✅⚠❌]\uFE0F?\s*/, '')
  }
  if (!target.includes(text)) problems.push(`准入门槛与原文不一致：${text}`)
}
if (itemCount !== 13) problems.push(`预期 13 条门槛，原文解析到 ${itemCount} 条`)

// ── 2) 凭据扫描 ──
const theme = readFileSync(join(root, '文档或文件', '主题.txt'), 'utf8')
const secrets = theme
  .split(/\r?\n/)
  .map((line) => /^(账号|密码|手机号)[：:]\s*(.+)$/.exec(line.trim()))
  .filter(Boolean)
  .map((m) => m[2].trim())
  .filter((value) => value.length >= 4)

const scanTargets = [
  ...walk(join(root, 'src')),
  join(root, 'index.html'),
  ...walk(join(root, 'dist')),
  ...walk(join(root, 'dist-single')),
].filter(existsSync)
for (const file of scanTargets) {
  const content = readFileSync(file, 'utf8')
  for (const secret of secrets) {
    if (content.includes(secret)) problems.push(`发现凭据泄漏：${file}`)
  }
}

if (problems.length) {
  for (const p of problems) console.error(`[check] ${p}`)
  process.exit(1)
}
console.log(`[check] 准入门槛 ${itemCount} 条与原文一致；${scanTargets.length} 个文件未发现账号、密码、手机号。`)
