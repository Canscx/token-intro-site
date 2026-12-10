import { useCallback, useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

export type TypewriterPhase = 'wait' | 'typing' | 'idle' | 'done'

type Options = {
  /** 字体就绪后多久打出第一个字符（毫秒） */
  start?: number
  /** 相邻两个字符的间隔（毫秒） */
  interval?: number
  /** 打完以后光标闪几下（亮→灭 算一下） */
  blinks?: number
  /** 闪一下的周期（毫秒）：前一半亮，后一半灭 */
  blink?: number
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const FONT_WAIT = 400

/**
 * 打字机：页面加载时把 full 逐字打出，只播一遍；另提供 replay() 供点击「Token」时重播彩蛋。
 * 只负责「已经打出几个字」和光标状态；宽度由调用方的占位层撑住，打字过程中不会改变布局。
 * 打完以后光标闪 blinks 下就消失；系统开启「减少动态效果」时直接给出完整文字，不排任何定时器。
 */
export function useTypewriter(full: string, { start = 0, interval = 100, blinks = 2, blink = 600 }: Options = {}) {
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION).matches)
  const [count, setCount] = useState(() => (reduced ? full.length : 0))
  const [ready, setReady] = useState(false)
  const [done, setDone] = useState(false)
  const [run, setRun] = useState(0)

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
  }, [reduced, ready, count, full, start, interval, run])

  // 打完：光标闪 blinks 下再消失
  useEffect(() => {
    if (reduced || !ready || count < full.length) return
    const timer = window.setTimeout(() => setDone(true), blink * blinks)
    return () => window.clearTimeout(timer)
  }, [reduced, ready, count, full, blink, blinks, run])

  const replay = useCallback(() => {
    if (reduced || full.length === 0) return
    setDone(false)
    setCount(0)
    setReady(true)
    setRun((current) => current + 1)
  }, [reduced, full.length])

  const phase: TypewriterPhase =
    reduced || full.length === 0
      ? 'done'
      : count < full.length
        ? count === 0
          ? 'wait'
          : 'typing'
        : done
          ? 'done'
          : 'idle'

  // 闪烁本身交给 CSS 动画；时长与次数也从这里给，两边不会各写一个数字
  const caretStyle: CSSProperties = { animationDuration: `${blink}ms`, animationIterationCount: blinks }

  return { text: full.slice(0, count), phase, caretStyle, replay }
}
