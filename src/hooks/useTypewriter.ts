import { useEffect, useState } from 'react'

export type TypewriterPhase = 'wait' | 'typing' | 'idle' | 'fading' | 'done'

type Options = {
  /** 字体就绪后多久打出第一个字符（毫秒） */
  start?: number
  /** 相邻两个字符的间隔（毫秒） */
  interval?: number
  /** 打完到光标开始淡出的停留（毫秒） */
  hold?: number
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const FONT_WAIT = 400
const FADE = 300

/**
 * 打字机：页面加载时把 full 逐字打出，只播一遍。
 * 只负责「已经打出几个字」和光标状态；宽度由调用方的占位层撑住，打字过程中不会改变布局。
 * 系统开启「减少动态效果」时直接给出完整文字，不排任何定时器。
 */
export function useTypewriter(full: string, { start = 520, interval = 100, hold = 900 }: Options = {}) {
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION).matches)
  const [count, setCount] = useState(() => (reduced ? full.length : 0))
  const [ready, setReady] = useState(false)
  const [tail, setTail] = useState<'idle' | 'fading' | 'done' | null>(null)

  // 字体就绪后再开始，避免打字途中字体替换让字母宽度跳动；最多等 FONT_WAIT
  useEffect(() => {
    if (reduced) return
    let started = false
    const go = () => {
      if (started) return
      started = true
      setReady(true)
    }
    const timer = window.setTimeout(go, FONT_WAIT)
    void document.fonts?.ready.then(go, go)
    return () => {
      started = true
      window.clearTimeout(timer)
    }
  }, [reduced])

  // 逐字打出
  useEffect(() => {
    if (reduced || !ready || count >= full.length) return
    const timer = window.setTimeout(
      () => setCount((current) => Math.min(current + 1, full.length)),
      count === 0 ? start : interval,
    )
    return () => window.clearTimeout(timer)
  }, [reduced, ready, count, full, start, interval])

  // 打完：光标停一会儿再淡出
  useEffect(() => {
    if (reduced || !ready || count < full.length) return
    setTail('idle')
    const fading = window.setTimeout(() => setTail('fading'), hold)
    const done = window.setTimeout(() => setTail('done'), hold + FADE)
    return () => {
      window.clearTimeout(fading)
      window.clearTimeout(done)
    }
  }, [reduced, ready, count, full, hold])

  const phase: TypewriterPhase =
    reduced || full.length === 0
      ? 'done'
      : count < full.length
        ? count === 0
          ? 'wait'
          : 'typing'
        : (tail ?? 'idle')

  return { text: full.slice(0, count), phase }
}
