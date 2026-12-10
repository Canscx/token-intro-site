import { useCallback, useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { site } from '../content/site'
import { BrandMark } from './BrandMark'
import mark from './BrandMark.module.css'
import { ThemeToggle } from './ThemeToggle'
import s from './Navbar.module.css'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const [hovered, setHovered] = useState<string | null>(null)
  const [bar, setBar] = useState({ left: 0, width: 0, shown: false })
  const navRef = useRef<HTMLElement>(null)
  const drawerRef = useRef<HTMLDialogElement>(null)
  // 只导航到页面上显示的板块
  const navItems = site.nav.filter((item) => site.sections[item.id] !== false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null)
    if (!('IntersectionObserver' in window) || sections.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )
    sections.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  // 指示条：悬停或聚焦的菜单项优先，否则停在当前板块；导航隐藏（窄屏）时不显示
  const placeBar = useCallback(() => {
    const target = hovered ?? active
    const link = target ? navRef.current?.querySelector<HTMLElement>(`a[href="#${target}"]`) : null
    setBar(
      link && link.offsetWidth > 0
        ? { left: link.offsetLeft + 12, width: link.offsetWidth - 24, shown: true }
        : { left: 0, width: 0, shown: false },
    )
  }, [hovered, active])

  useEffect(() => {
    placeBar()
    window.addEventListener('resize', placeBar)
    return () => window.removeEventListener('resize', placeBar)
  }, [placeBar])

  const openDrawer = () => drawerRef.current?.showModal()
  const closeDrawer = () => drawerRef.current?.close()

  return (
    <>
      <header className={s.header} data-scrolled={scrolled}>
        <div className={`container ${s.inner}`}>
          <a href="#top" className={s.brand} aria-label={site.brand.full}>
            <BrandMark size={30} className={`${mark.mark} ${s.brandMark}`} />
            <span className={s.brandName}>{site.brand.name}</span>
          </a>

          <nav ref={navRef} className={s.nav} aria-label="页面导航" onPointerLeave={() => setHovered(null)}>
            <ul>
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-current={active === item.id ? 'true' : undefined}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse') setHovered(item.id)
                    }}
                    onFocus={() => setHovered(item.id)}
                    onBlur={() => setHovered(null)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            {/* 指示条：跟着鼠标或焦点在菜单项之间滑动 */}
            <span
              className={s.indicator}
              data-shown={bar.shown}
              style={{ transform: `translateX(${bar.left}px)`, width: bar.width }}
              aria-hidden="true"
            />
          </nav>

          <div className={s.actions}>
            <ThemeToggle />
            <a href="#platforms" className={`btn btn-primary btn-sm ${s.cta}`} data-magnet>
              平台入口
            </a>
            <button
              type="button"
              className={s.menuBtn}
              onClick={openDrawer}
              aria-label="打开导航菜单"
              aria-haspopup="dialog"
              aria-controls="nav-drawer"
            >
              <Menu size={22} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <dialog
        id="nav-drawer"
        ref={drawerRef}
        className={s.drawer}
        aria-label="导航菜单"
        onClick={(event) => {
          if (event.target === drawerRef.current) closeDrawer()
        }}
      >
        <div className={s.drawerInner}>
          <div className={s.drawerHead}>
            <span className={s.brand}>
              <BrandMark size={28} className={mark.mark} />
              <span className={s.brandName}>{site.brand.full}</span>
            </span>
            <button type="button" className={s.menuBtn} onClick={closeDrawer} aria-label="关闭导航菜单">
              <X size={22} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <nav className={s.drawerNav} aria-label="移动端导航">
            <ul>
              {navItems.map((item) => (
                <li key={item.id}>
                  <a href={item.href} onClick={closeDrawer} aria-current={active === item.id ? 'true' : undefined}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className={s.drawerFoot}>
            <a href="#platforms" className="btn btn-primary btn-block" onClick={closeDrawer}>
              平台入口
            </a>
          </div>
        </div>
      </dialog>
    </>
  )
}
