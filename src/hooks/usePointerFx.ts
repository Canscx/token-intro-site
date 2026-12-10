import { useEffect } from 'react'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))
const round = (value: number) => Math.round(value * 10) / 10

/**
 * 鼠标交互（仅 PC）：
 * 1. 门控：设备有鼠标且未开启「减少动态效果」时，给 <html> 加 data-pointer-fx，CSS 里的悬停动效才生效；
 * 2. 卡片聚光：把鼠标在 [data-glow] 元素内的坐标写进 --mx / --my；
 * 3. 按钮磁吸：[data-magnet] 元素朝鼠标方向轻微偏移，移开回弹。
 * 坐标与位移按帧合并写入；触屏、触控笔的指针事件直接忽略。
 */
export function usePointerFx() {
  useEffect(() => {
    const fine = window.matchMedia(FINE_POINTER)
    const reduced = window.matchMedia(REDUCED_MOTION)
    const root = document.documentElement
    const enabled = () => fine.matches && !reduced.matches

    const applyGate = () => root.toggleAttribute('data-pointer-fx', enabled())
    applyGate()
    fine.addEventListener('change', applyGate)
    reduced.addEventListener('change', applyGate)

    let frame = 0
    let glow: { el: HTMLElement; x: number; y: number } | null = null
    let magnet: { el: HTMLElement; x: number; y: number } | null = null
    let pulled: HTMLElement | null = null

    const apply = () => {
      frame = 0
      if (glow) {
        glow.el.style.setProperty('--mx', `${glow.x}px`)
        glow.el.style.setProperty('--my', `${glow.y}px`)
      }
      if (magnet) {
        magnet.el.style.transform = `translate(${magnet.x}px, ${magnet.y}px)`
      }
    }

    const release = () => {
      if (pulled) pulled.style.transform = ''
      pulled = null
      magnet = null
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !enabled()) return
      const target = event.target instanceof Element ? event.target : null

      const glowEl = target?.closest<HTMLElement>('[data-glow]') ?? null
      if (glowEl) {
        const rect = glowEl.getBoundingClientRect()
        glow = { el: glowEl, x: Math.round(event.clientX - rect.left), y: Math.round(event.clientY - rect.top) }
      } else {
        glow = null
      }

      const magnetEl = target?.closest<HTMLElement>('[data-magnet]') ?? null
      if (magnetEl !== pulled) {
        if (pulled) pulled.style.transform = ''
        pulled = magnetEl
      }
      if (magnetEl) {
        const rect = magnetEl.getBoundingClientRect()
        const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.25
        const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.4
        magnet = { el: magnetEl, x: clamp(round(dx), 8), y: clamp(round(dy), 6) }
      } else {
        // 离开按钮：清掉待写入的位移，否则下一帧又会把按钮吸回去
        magnet = null
      }

      if (!frame && (glow || magnet)) frame = window.requestAnimationFrame(apply)
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerleave', release)
    window.addEventListener('blur', release)

    return () => {
      fine.removeEventListener('change', applyGate)
      reduced.removeEventListener('change', applyGate)
      document.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', release)
      window.removeEventListener('blur', release)
      if (frame) window.cancelAnimationFrame(frame)
      release()
      root.removeAttribute('data-pointer-fx')
    }
  }, [])
}
