import { useEffect, useRef, useState, type RefObject } from 'react'
import { AI_BRAND_MAP, type AiBrandId } from './AiBrandIcons'
import s from './HeroAiBackdrop.module.css'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const DESKTOP_WIDTH = '(min-width: 900px)'

/**
 * 5 行 × 6 列交错矩阵：精心编排顺序，保证上下左右及斜对角相邻位置不重复同一品牌，
 * 且 9 家主流大模型在背景各个角落均衡分布。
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
  /** 作用域标记，便于区分首屏与压轴结语等不同区域 */
  scope?: 'hero' | 'closing'
  /** 首次挂载时是否自动播放一次柔光扫屏预览（默认开启，压轴结语可关闭） */
  autoSweep?: boolean
  /** 矩阵行数（首屏默认 5 行，较矮板块如压轴结语可用 4 行） */
  rows?: number
  /** 递增时重新触发一次柔光巡回扫描（供右上「多模型聚合」浮卡彩蛋调用） */
  sweepTrigger?: number
  /** 居中宣言类板块：在文字实际外接范围周围创建柔和羽化透明避让带，仅在文字以外的空白区显露 Logo */
  featherZoneSelector?: string
}

/** 精确测量容器内所有可见叶子节点与独立胶囊的联合包围盒（不把块级空行宽度算进去） */
function measureVisualContentRect(root: HTMLElement): DOMRect | null {
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity

  const include = (r: DOMRect) => {
    if (r.width === 0 || r.height === 0) return
    if (r.left < left) left = r.left
    if (r.top < top) top = r.top
    if (r.right > right) right = r.right
    if (r.bottom > bottom) bottom = r.bottom
  }

  const items = root.querySelectorAll<HTMLElement>('[data-feather-box], [data-typewriter], span, li')
  for (const el of items) {
    if (el.classList.contains('sr-only') || el.closest('.sr-only')) continue
    if (el.hasAttribute('data-feather-box')) {
      include(el.getBoundingClientRect())
      continue
    }
    if (el.closest('[data-feather-box]')) continue
    if (el.closest('[data-typewriter]') && !el.hasAttribute('data-typewriter')) continue
    if (!el.hasAttribute('data-typewriter') && el.children.length > 0) continue
    include(el.getBoundingClientRect())
  }

  if (right <= left || bottom <= top) return null
  return new DOMRect(left, top, right - left, bottom - top)
}

export function HeroAiBackdrop({
  containerRef,
  scope = 'hero',
  autoSweep = true,
  rows = BRAND_ROWS.length,
  sweepTrigger = 0,
  featherZoneSelector,
}: Props) {
  const [enabled, setEnabled] = useState(false)
  const backdropRef = useRef<HTMLDivElement>(null)
  const safeZoneRef = useRef<HTMLDivElement>(null)
  const triggerSweepRef = useRef<(() => void) | null>(null)

  const visibleRows = BRAND_ROWS.slice(0, Math.max(1, Math.min(rows, BRAND_ROWS.length)))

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
    let sweeping = autoSweep
    let manualSweep = false
    let sweepStartTime = performance.now()
    let sweepDelay = 220
    let pointerInside = false
    let manualAnchorX = 0
    let manualAnchorY = 0
    let lastMouseX = 0
    let lastMouseY = 0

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
      layer.dataset.sweeping = sweeping ? 'true' : 'false'
    }

    const sweepDuration = 1650

    const tick = (now: number) => {
      frame = 0

      if (sweeping) {
        const elapsed = now - sweepStartTime - sweepDelay
        if (elapsed < 0) {
          frame = window.requestAnimationFrame(tick)
          return
        }
        const progress = Math.min(1, elapsed / sweepDuration)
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
          manualSweep = false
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

    triggerSweepRef.current = () => {
      sweeping = true
      manualSweep = true
      sweepDelay = 0
      sweepStartTime = performance.now()
      manualAnchorX = lastMouseX
      manualAnchorY = lastMouseY
      writeVars()
      schedule()
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = section.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      lastMouseX = x
      lastMouseY = y

      // 用户刚点击「多模型聚合」主动触发扫光时，允许微手抖不打断扫光，大幅移动鼠标才接管
      if (sweeping && manualSweep) {
        const dist = Math.hypot(x - manualAnchorX, y - manualAnchorY)
        if (dist < 42) return
        manualSweep = false
      }

      if (!pointerInside) {
        pointerInside = true
        if (!sweeping && curA < 0.01) {
          curX = x
          curY = y
        }
        sweeping = false
      } else if (sweeping) {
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
    if (autoSweep) schedule()

    section.addEventListener('pointermove', onMove, { passive: true })
    section.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)

    return () => {
      triggerSweepRef.current = null
      if (frame) window.cancelAnimationFrame(frame)
      section.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
    }
  }, [enabled, containerRef, autoSweep])

  useEffect(() => {
    if (sweepTrigger > 0) triggerSweepRef.current?.()
  }, [sweepTrigger])

  // 智能文字避让：
  // - 羽化模式（如压轴结语）：围绕文字真实轮廓写入纯透明椭圆羽化镂空遮罩（零实色补丁，深浅通透），仅在文字外的空白处显露 Logo；
  // - 首屏模式：按大标题与三枚要点胶囊的真实几何范围整颗隐藏相交的 Logo 单元，副标题空白通道不受影响。
  useEffect(() => {
    if (!enabled) return
    const section = containerRef.current
    const layer = backdropRef.current
    const safeZone = safeZoneRef.current
    if (!section || !layer) return

    const padX = 12
    const padY = 10

    const syncAvoidance = () => {
      if (featherZoneSelector && safeZone) {
        const zone = section.querySelector<HTMLElement>(featherZoneSelector)
        const secRect = section.getBoundingClientRect()
        const contentRect = zone ? measureVisualContentRect(zone) : null

        if (contentRect && secRect.width > 0 && secRect.height > 0) {
          const cx = contentRect.left - secRect.left + contentRect.width / 2
          const cy = contentRect.top - secRect.top + contentRect.height / 2
          // 居中宣言天然呈「上窄胶囊 - 中宽大字 - 下窄理念」椭圆轮廓：内环完全清空，外环 76px 柔雾羽化
          const innerRx = contentRect.width / 2 + 38
          const innerRy = contentRect.height / 2 + 34
          const outerRx = innerRx + 76
          const outerRy = innerRy + 56
          const innerStop = Math.round((innerRx / outerRx) * 100)

          safeZone.style.setProperty('--safe-cx', `${Math.round(cx)}px`)
          safeZone.style.setProperty('--safe-cy', `${Math.round(cy)}px`)
          safeZone.style.setProperty('--safe-rx', `${Math.round(outerRx)}px`)
          safeZone.style.setProperty('--safe-ry', `${Math.round(outerRy)}px`)
          safeZone.style.setProperty('--safe-stop', `${innerStop}%`)
          safeZone.dataset.feather = 'true'

          // 同步隐藏完全落入文字核心区内的徽章，减少无效渲染
          const badges = layer.querySelectorAll<HTMLElement>('[data-ai-badge]')
          for (const badge of badges) {
            const b = badge.getBoundingClientRect()
            const bx = b.left - secRect.left + b.width / 2
            const by = b.top - secRect.top + b.height / 2
            const norm = ((bx - cx) / innerRx) ** 2 + ((by - cy) / innerRy) ** 2
            badge.toggleAttribute('data-avoid', norm < 0.92)
          }
        }
        return
      }

      const obstacles: DOMRect[] = []
      const titleEl = section.querySelector<HTMLElement>('#hero-title')
      const pointsEl = section.querySelector<HTMLElement>('[data-hero-points]')
      if (titleEl) {
        const titleRect = measureVisualContentRect(titleEl)
        if (titleRect) {
          obstacles.push(
            new DOMRect(
              titleRect.left - padX,
              titleRect.top - padY,
              titleRect.width + padX * 2,
              titleRect.height + padY * 2,
            ),
          )
        }
      }
      if (pointsEl) {
        const pills = pointsEl.querySelectorAll<HTMLElement>('li')
        if (pills.length > 0) {
          let left = Infinity
          let top = Infinity
          let right = -Infinity
          let bottom = -Infinity
          for (const pill of pills) {
            const b = pill.getBoundingClientRect()
            if (b.left < left) left = b.left
            if (b.top < top) top = b.top
            if (b.right > right) right = b.right
            if (b.bottom > bottom) bottom = b.bottom
          }
          obstacles.push(new DOMRect(left - 8, top - 6, right - left + 16, bottom - top + 12))
        }
      }

      const badges = layer.querySelectorAll<HTMLElement>('[data-ai-badge]')
      for (const badge of badges) {
        const b = badge.getBoundingClientRect()
        const overlaps = obstacles.some(
          (obs) => b.right > obs.left && b.left < obs.right && b.bottom > obs.top && b.top < obs.bottom,
        )
        badge.toggleAttribute('data-avoid', overlaps)
      }
    }

    syncAvoidance()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncAvoidance) : null
    observer?.observe(section)
    window.addEventListener('resize', syncAvoidance, { passive: true })
    section.addEventListener('pointerenter', syncAvoidance, { passive: true })
    void document.fonts?.ready.then(syncAvoidance)
    const settleTimer = window.setTimeout(syncAvoidance, 900)

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', syncAvoidance)
      section.removeEventListener('pointerenter', syncAvoidance)
      window.clearTimeout(settleTimer)
    }
  }, [enabled, containerRef, featherZoneSelector])

  if (!enabled) return null

  return (
    <div
      ref={backdropRef}
      className={s.backdrop}
      data-ai-backdrop={scope}
      data-active="false"
      data-sweeping="false"
      aria-hidden="true"
    >
      {/* 光圈内的柔和微光与建筑点阵底纹 */}
      <div className={s.ambient} />
      <div className={s.dotGrid} />

      {/* 柔透原色 AI 品牌矩阵：外层可承载文字区纯透明羽化镂空，内层承载鼠标径向探照灯 */}
      <div ref={safeZoneRef} className={s.logoSafeZone}>
        <div className={s.logoMask}>
          <div className={s.rows}>
            {visibleRows.map((row, rowIndex) => (
              <div key={rowIndex} className={rowIndex % 2 === 1 ? `${s.row} ${s.rowOffset}` : s.row}>
                {row.map((brandId, colIndex) => {
                  const brand = AI_BRAND_MAP[brandId]
                  const Icon = brand.Icon
                  return (
                    <div key={`${rowIndex}-${colIndex}`} className={s.badge} data-ai-badge>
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
      </div>
    </div>
  )
}
