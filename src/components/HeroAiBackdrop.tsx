import { useEffect, useRef, useState, type RefObject } from 'react'
import { AI_BRAND_MAP, type AiBrandId } from './AiBrandIcons'
import s from './HeroAiBackdrop.module.css'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const DESKTOP_WIDTH = '(min-width: 900px)'

/**
 * 5 行 × 6 列交错矩阵：精心编排顺序，保证上下左右及斜对角相邻位置不重复同一品牌，
 * 且 9 家主流大模型在首屏各个角落均衡分布。
 */
const BRAND_ROWS: readonly (readonly AiBrandId[])[] = [
  ['deepseek', 'claude', 'gemini', 'chatgpt', 'minimax', 'kimi'],
  ['grok', 'glm', 'mimo', 'deepseek', 'claude', 'gemini'],
  ['minimax', 'chatgpt', 'kimi', 'grok', 'glm', 'mimo'],
  ['claude', 'gemini', 'deepseek', 'minimax', 'kimi', 'chatgpt'],
  ['glm', 'mimo', 'grok', 'claude', 'deepseek', 'gemini'],
]

type Props = {
  containerRef: RefObject<HTMLElement | null>
}

export function HeroAiBackdrop({ containerRef }: Props) {
  const [enabled, setEnabled] = useState(false)
  const backdropRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = window.matchMedia(FINE_POINTER)
    const reduced = window.matchMedia(REDUCED_MOTION)
    const desktop = window.matchMedia(DESKTOP_WIDTH)

    const sync = () => setEnabled(fine.matches && desktop.matches && !reduced.matches)
    sync()

    fine.addEventListener('change', sync)
    reduced.addEventListener('change', sync)
    desktop.addEventListener('change', sync)
    return () => {
      fine.removeEventListener('change', sync)
      reduced.removeEventListener('change', sync)
      desktop.removeEventListener('change', sync)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    const section = containerRef.current
    const layer = backdropRef.current
    if (!section || !layer) return

    let frame = 0
    let sweeping = true
    let pointerInside = false

    let curX = 0
    let curY = 0
    let curA = 0
    let curR = 295

    let targetX = 0
    let targetY = 0
    let targetA = 0
    let targetR = 295

    const writeVars = () => {
      layer.style.setProperty('--spot-x', `${Math.round(curX * 10) / 10}px`)
      layer.style.setProperty('--spot-y', `${Math.round(curY * 10) / 10}px`)
      layer.style.setProperty('--spot-r', `${Math.round(curR)}px`)
      layer.style.setProperty('--spot-a', curA < 0.004 ? '0' : curA.toFixed(3))
      layer.dataset.active = curA >= 0.004 ? 'true' : 'false'
    }

    // 阶段一：开场单次柔光扫过，从左上缓弧掠过首屏到右下，惊鸿一瞥后归于纯净
    const sweepDelay = 220
    const sweepDuration = 1650
    const startTime = performance.now()

    const tick = (now: number) => {
      frame = 0

      if (sweeping) {
        const elapsed = now - startTime - sweepDelay
        if (elapsed < 0) {
          frame = window.requestAnimationFrame(tick)
          return
        }
        const progress = Math.min(1, elapsed / sweepDuration)
        // 平滑缓出进程
        const eased = 1 - (1 - progress) ** 2.1
        const rect = section.getBoundingClientRect()
        curX = rect.width * (0.12 + eased * 0.76)
        curY = rect.height * (0.24 + eased * 0.48 - Math.sin(Math.PI * progress) * 0.1)
        curR = 340
        curA = Math.sin(Math.PI * progress) ** 0.85 * 0.96
        writeVars()

        if (progress < 1) {
          frame = window.requestAnimationFrame(tick)
        } else {
          sweeping = false
          curA = 0
          writeVars()
        }
        return
      }

      // 阶段二：PC 端鼠标阻尼探照灯
      curX += (targetX - curX) * 0.15
      curY += (targetY - curY) * 0.15
      curR += (targetR - curR) * 0.12
      curA += (targetA - curA) * 0.12

      const settled =
        Math.abs(targetX - curX) < 0.3 &&
        Math.abs(targetY - curY) < 0.3 &&
        Math.abs(targetR - curR) < 0.5 &&
        Math.abs(targetA - curA) < 0.004

      if (settled) {
        curX = targetX
        curY = targetY
        curR = targetR
        curA = targetA
      }
      writeVars()

      if (!settled) {
        frame = window.requestAnimationFrame(tick)
      }
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = section.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      if (!pointerInside) {
        pointerInside = true
        if (!sweeping && curA < 0.01) {
          // 从全透明首次进入时直接把光斑放到鼠标位置，避免从角落飞过来
          curX = x
          curY = y
        }
        sweeping = false
      }

      targetX = x
      targetY = y
      targetR = 295
      targetA = 1
      schedule()
    }

    const onLeave = () => {
      pointerInside = false
      if (sweeping) return
      targetA = 0
      targetR = 210
      schedule()
    }

    writeVars()
    schedule()

    section.addEventListener('pointermove', onMove, { passive: true })
    section.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      section.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
    }
  }, [enabled, containerRef])

  if (!enabled) return null

  return (
    <div ref={backdropRef} className={s.backdrop} data-ai-backdrop data-active="false" aria-hidden="true">
      {/* 光圈内的柔和微光与建筑点阵底纹 */}
      <div className={s.ambient} />
      <div className={s.dotGrid} />

      {/* 柔透原色 AI 品牌矩阵，受径向光圈遮罩显露 */}
      <div className={s.logoMask}>
        <div className={s.rows}>
          {BRAND_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className={rowIndex % 2 === 1 ? `${s.row} ${s.rowOffset}` : s.row}>
              {row.map((brandId, colIndex) => {
                const brand = AI_BRAND_MAP[brandId]
                const Icon = brand.Icon
                return (
                  <div key={`${rowIndex}-${colIndex}`} className={s.badge}>
                    <span className={brand.standaloneWordmark ? `${s.iconBox} ${s.iconWordmark}` : s.iconBox}>
                      <Icon className={s.icon} />
                    </span>
                    {brand.standaloneWordmark ? null : <span className={s.label}>{brand.label}</span>}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {/* 左侧标题区柔光缓冲垫，保证大标题与副标题在任何光圈位置都锐利易读 */}
      <div className={s.copyShield} />
    </div>
  )
}
