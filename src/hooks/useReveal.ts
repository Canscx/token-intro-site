import { useEffect } from 'react'

/**
 * 板块入场：滚动进入视口时给 [data-reveal] 元素加 data-visible。
 * 仅对已进入或已滚过视口的元素显现（不再用全局定时提前把下方所有板块显示掉），
 * 兼顾「滚到页面下半段依然有渐入动效」与「绝不漏显卡白屏」。
 */
export function useReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    const showAll = () => nodes.forEach((node) => node.setAttribute('data-visible', ''))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !('IntersectionObserver' in window)) {
      showAll()
      return
    }

    const pending = new Set<HTMLElement>()

    const reveal = (node: HTMLElement) => {
      node.setAttribute('data-visible', '')
      pending.delete(node)
      observer.unobserve(node)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          reveal(entry.target as HTMLElement)
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.02 },
    )

    // 兜底检查：把已进入或已滚过视口却尚未显形的元素立即点亮
    const sweepVisible = () => {
      const limit = window.innerHeight * 0.95
      for (const node of pending) {
        if (node.getBoundingClientRect().top < limit) reveal(node)
      }
    }

    const initialLimit = window.innerHeight * 0.92
    for (const node of nodes) {
      if (node.getBoundingClientRect().top < initialLimit) {
        node.setAttribute('data-visible', '')
      } else {
        pending.add(node)
        observer.observe(node)
      }
    }

    let raf = 0
    const onScroll = () => {
      if (pending.size === 0 || raf) return
      raf = window.requestAnimationFrame(() => {
        raf = 0
        sweepVisible()
      })
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [])
}
