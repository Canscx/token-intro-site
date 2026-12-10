import { useEffect } from 'react'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

/**
 * 鼠标交互（仅 PC）：
 * 1. 门控：设备有鼠标且未开启「减少动态效果」时，给 <html> 加 data-pointer-fx，CSS 里的悬停动效才生效；
 * 2. 卡片聚光：把鼠标在 [data-glow] 元素内的坐标写进 --mx / --my；
 * 坐标按帧合并写入；触屏、触控笔的指针事件直接忽略。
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

    const apply = () => {
      frame = 0
      if (glow) {
        glow.el.style.setProperty('--mx', `${glow.x}px`)
        glow.el.style.setProperty('--my', `${glow.y}px`)
      }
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

      if (!frame && glow) frame = window.requestAnimationFrame(apply)
    }

    document.addEventListener('pointermove', onMove, { passive: true })

    return () => {
      fine.removeEventListener('change', applyGate)
      reduced.removeEventListener('change', applyGate)
      document.removeEventListener('pointermove', onMove)
      if (frame) window.cancelAnimationFrame(frame)
      root.removeAttribute('data-pointer-fx')
    }
  }, [])
}
