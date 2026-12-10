import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { site } from '../content/site'
import { introVideoUrl } from '../lib/video'
import { AI_BRAND_MAP, AI_BRANDS, type AiBrandId } from './AiBrandIcons'
import { BrandMark } from './BrandMark'
import mark from './BrandMark.module.css'
import s from './Footer.module.css'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const DAMPING = 2.65
const BASE_IMPULSE = 960
const COMBO_IMPULSE = 780
const MAX_VELOCITY = 4200
const TURBO_THRESHOLD = 1500
const SETTLE_THRESHOLD = 240

type BrandPop = {
  id: number
  brandId: AiBrandId
  dx: number
  peak: number
  rot: number
  delay: number
}

function pickDistinctBrands(count: number): AiBrandId[] {
  const ids = AI_BRANDS.map((b) => b.id)
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids.slice(0, count)
}

export function Footer() {
  const footerLinks = site.footer.links.filter(
    (item) => site.sections[item.id] !== false && (item.id !== 'video' || Boolean(introVideoUrl)),
  )

  const [pops, setPops] = useState<BrandPop[]>([])
  const seqRef = useRef(0)
  const timersRef = useRef<number[]>([])
  const spinnerRef = useRef<HTMLSpanElement>(null)
  const spinRef = useRef({
    angle: 0,
    velocity: 0,
    settling: false,
    targetAngle: 0,
    raf: 0,
    lastTime: 0,
  })

  useEffect(() => {
    const timers = timersRef.current
    const spin = spinRef.current
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      if (spin.raf) window.cancelAnimationFrame(spin.raf)
    }
  }, [])

  const startSpinLoop = () => {
    const spin = spinRef.current
    if (spin.raf) return

    const step = (now: number) => {
      const el = spinnerRef.current
      if (!el) {
        spin.raf = 0
        return
      }

      const dt = spin.lastTime ? Math.min(0.05, (now - spin.lastTime) / 1000) : 1 / 60
      spin.lastTime = now

      if (!spin.settling) {
        spin.angle += spin.velocity * dt
        spin.velocity *= Math.exp(-DAMPING * dt)
        if (spin.velocity < SETTLE_THRESHOLD) {
          spin.settling = true
          // 顺着旋转方向锁定下一个 360° 整数倍，绝不倒转，稳稳停回端正 0°
          spin.targetAngle = Math.ceil((spin.angle + 1) / 360) * 360
        }
      } else {
        const remain = spin.targetAngle - spin.angle
        if (remain <= 0.35) {
          spin.angle = 0
          spin.velocity = 0
          spin.settling = false
          spin.targetAngle = 0
          spin.lastTime = 0
          spin.raf = 0
          el.style.transform = ''
          el.style.setProperty('--spin-glow', '0')
          el.dataset.spinning = 'false'
          return
        }
        const cruise = Math.max(spin.velocity * Math.exp(-3.4 * dt), remain * 6.2)
        const advance = Math.min(remain, cruise * dt)
        spin.angle += advance
        spin.velocity = advance / Math.max(dt, 0.001)
      }

      const glow = Math.max(0, Math.min(1, (spin.velocity - TURBO_THRESHOLD) / 1900))
      el.style.transform = `rotate(${spin.angle.toFixed(1)}deg)`
      el.style.setProperty('--spin-glow', glow < 0.01 ? '0' : glow.toFixed(3))
      el.dataset.spinning = 'true'

      spin.raf = window.requestAnimationFrame(step)
    }

    spin.lastTime = performance.now()
    spin.raf = window.requestAnimationFrame(step)
  }

  const onBrandClick = () => {
    if (typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION).matches) return

    // 物理角速度叠加：单点畅快转满 1 圈，狂点持续加速飙升
    const spin = spinRef.current
    const wasActive = spin.raf !== 0
    spin.settling = false
    spin.velocity = wasActive
      ? Math.min(MAX_VELOCITY, spin.velocity + COMBO_IMPULSE)
      : BASE_IMPULSE
    const isTurbo = spin.velocity >= TURBO_THRESHOLD + 120
    startSpinLoop()

    // 平时随机蹦出 3~4 枚不同 AI 图标；飙到高速 Turbo 态时加量蹦出 5~6 枚
    const count = isTurbo
      ? (Math.random() < 0.5 ? 5 : 6)
      : (Math.random() < 0.5 ? 3 : 4)
    const picks = pickDistinctBrands(count)
    const batchId = ++seqRef.current * 10
    // 偏向 Logo 上方及右侧安全扇形区，窄屏手机左边缘也绝不横向溢出
    const offsetMap: Record<number, readonly number[]> = {
      3: [-4, 34, 72],
      4: [-6, 26, 58, 90],
      5: [-6, 22, 50, 78, 106],
      6: [-6, 18, 42, 66, 90, 114],
    }
    const baseOffsets = offsetMap[count]
    const burst: BrandPop[] = picks.map((brandId, i) => ({
      id: batchId + i,
      brandId,
      dx: baseOffsets[i] + Math.round((Math.random() - 0.5) * 10),
      peak: -(isTurbo ? 52 + Math.round(Math.random() * 24) : 44 + Math.round(Math.random() * 20)),
      rot: Math.round((i - (count - 1) / 2) * 10 + (Math.random() - 0.5) * 8),
      delay: i * (isTurbo ? 34 : 42),
    }))

    const ids = new Set(burst.map((item) => item.id))
    setPops((current) => [...current, ...burst])

    const timer = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== timer)
      setPops((current) => current.filter((item) => !ids.has(item.id)))
    }, 1060)
    timersRef.current.push(timer)
  }

  return (
    <footer className={s.footer}>
      <div className={`container ${s.inner}`} data-reveal>
        <button
          type="button"
          className={s.brand}
          data-footer-brand
          onClick={onBrandClick}
          aria-label={`${site.brand.name}，点击旋转并展示 AI 生态彩蛋`}
        >
          <span className={s.markWrap}>
            <span ref={spinnerRef} className={s.spinner} data-footer-spinner data-spinning="false">
              <BrandMark size={30} className={mark.mark} />
            </span>
            {pops.map((pop) => {
              const brand = AI_BRAND_MAP[pop.brandId]
              const Icon = brand.Icon
              return (
                <span
                  key={pop.id}
                  className={s.popBadge}
                  data-footer-pop
                  data-brand={pop.brandId}
                  aria-hidden="true"
                  style={
                    {
                      '--dx': `${pop.dx}px`,
                      '--peak': `${pop.peak}px`,
                      '--rot': `${pop.rot}deg`,
                      '--delay': `${pop.delay}ms`,
                    } as CSSProperties
                  }
                >
                  <Icon className={brand.standaloneWordmark ? `${s.popIcon} ${s.popIconWide}` : s.popIcon} />
                </span>
              )
            })}
          </span>
          <span className={s.brandName}>{site.brand.name}</span>
        </button>
        <nav className={s.nav} aria-label="页脚导航">
          <ul>
            {footerLinks.map((item) => (
              <li key={item.id}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className={`container ${s.legal}`} data-reveal>
        {site.footer.notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
        {site.footer.icp ? (
          <p>
            <a className={s.icp} href={site.footer.icp.url} target="_blank" rel="noopener noreferrer">
              {site.footer.icp.text}
            </a>
          </p>
        ) : null}
        {site.contact ? (
          <p>
            {site.contact.phone ? `电话：${site.contact.phone}　` : ''}
            {site.contact.wechat ? `微信：${site.contact.wechat}　` : ''}
            {site.contact.email ? `邮箱：${site.contact.email}` : ''}
          </p>
        ) : null}
      </div>
    </footer>
  )
}
