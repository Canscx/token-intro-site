import { useEffect } from 'react'

/**
 * 板块入场：进入视口时给 [data-reveal] 元素加 data-visible。
 * 首屏内的元素直接显示；脚本未运行或系统关闭动效时全部直接显示。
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

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-visible', '')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    )

    const viewport = window.innerHeight
    for (const node of nodes) {
      if (node.getBoundingClientRect().top < viewport * 0.92) node.setAttribute('data-visible', '')
      else observer.observe(node)
    }

    // 兜底：标签页在后台等情况下 4 秒后全部显示，避免内容一直不可见
    const timer = window.setTimeout(showAll, 4000)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [])
}
