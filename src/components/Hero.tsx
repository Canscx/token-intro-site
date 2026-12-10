import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowUpRight, BadgeDollarSign, Layers, SlidersHorizontal } from 'lucide-react'
import { useTypewriter } from '../hooks/useTypewriter'
import { plans } from '../content/plans'
import { site } from '../content/site'
import { HeroAiBackdrop } from './HeroAiBackdrop'
import s from './Hero.module.css'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const DESKTOP_WIDTH = '(min-width: 900px)'

const versionIcons: Record<string, typeof Layers> = {
  standard: BadgeDollarSign,
  premium: Layers,
  custom: SlidersHorizontal,
}
const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties

export function Hero() {
  const { hero } = site
  const { text, phase, caretStyle } = useTypewriter(hero.title.accent)
  const showCaret = phase === 'typing' || phase === 'idle'

  const heroRef = useRef<HTMLElement>(null)
  const visualRef = useRef<HTMLDivElement>(null)
  const [hoveredCard, setHoveredCard] = useState<'primary' | 'cycle' | null>(null)

  // 仅 PC 桌面端（精细鼠标 + 宽度 >= 900px + 未开启减少动态效果）启用右侧卡片 3D 视差阻尼倾斜
  useEffect(() => {
    const stage = visualRef.current
    if (!stage) return

    const fine = window.matchMedia(FINE_POINTER)
    const reduced = window.matchMedia(REDUCED_MOTION)
    const desktop = window.matchMedia(DESKTOP_WIDTH)
    const enabled = () => fine.matches && desktop.matches && !reduced.matches

    let frame = 0
    let curX = 0
    let curY = 0
    let targetX = 0
    let targetY = 0

    const writeVars = () => {
      stage.style.setProperty('--px', Math.abs(curX) < 0.002 ? '0' : curX.toFixed(3))
      stage.style.setProperty('--py', Math.abs(curY) < 0.002 ? '0' : curY.toFixed(3))
    }

    const tick = () => {
      frame = 0
      curX += (targetX - curX) * 0.14
      curY += (targetY - curY) * 0.14
      const settled = Math.abs(targetX - curX) < 0.003 && Math.abs(targetY - curY) < 0.003
      if (settled) {
        curX = targetX
        curY = targetY
      }
      writeVars()
      if (!settled) frame = window.requestAnimationFrame(tick)
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    const reset = () => {
      targetX = 0
      targetY = 0
      stage.removeAttribute('data-engaging')
      setHoveredCard(null)
      schedule()
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !enabled()) return
      const rect = stage.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
      targetX = Math.max(-1, Math.min(1, nx))
      targetY = Math.max(-1, Math.min(1, ny))
      stage.setAttribute('data-engaging', 'true')
      schedule()
    }

    const onMediaChange = () => {
      if (!enabled()) {
        curX = 0
        curY = 0
        targetX = 0
        targetY = 0
        stage.removeAttribute('data-engaging')
        setHoveredCard(null)
        writeVars()
      }
    }

    stage.addEventListener('pointermove', onMove, { passive: true })
    stage.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)
    fine.addEventListener('change', onMediaChange)
    reduced.addEventListener('change', onMediaChange)
    desktop.addEventListener('change', onMediaChange)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
      fine.removeEventListener('change', onMediaChange)
      reduced.removeEventListener('change', onMediaChange)
      desktop.removeEventListener('change', onMediaChange)
    }
  }, [])

  const onCardEnter = (card: 'primary' | 'cycle') => (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return
    setHoveredCard(card)
  }

  const onCardLeave = (card: 'primary' | 'cycle') => (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return
    setHoveredCard((current) => (current === card ? null : current))
  }

  return (
    <section ref={heroRef} id="top" className={s.hero} aria-labelledby="hero-title">
      <HeroAiBackdrop containerRef={heroRef} />
      <div className={`container ${s.grid}`}>
        <div className={s.copy}>
          <h1 id="hero-title" className={`${s.title} hero-enter`} style={delay(60)}>
            <span>
              {hero.title.before}{' '}
              <em className={s.type} data-typewriter data-phase={phase}>
                {/* 占位层：完整单词始终占着宽度，打字过程中标题不跳动 */}
                <span className={s.typeGhost} aria-hidden="true">
                  {hero.title.accent}
                </span>
                <span className={s.typeLive} aria-hidden="true" data-typewriter-live>
                  {text.split('').map((char, index) => (
                    <span key={index} className={s.letter} style={{ '--i': index } as CSSProperties}>
                      {char}
                    </span>
                  ))}
                  {showCaret ? <i className={s.caret} data-caret={phase} style={caretStyle} aria-hidden="true" /> : null}
                </span>
              </em>
              {/* 读屏与复制用：打字过程中也始终是完整标题 */}
              <span className="sr-only">{hero.title.accent}</span>
            </span>
            <span>{hero.title.after}</span>
          </h1>
          <p className={`${s.lead} hero-enter`} style={delay(120)}>
            {hero.lead}
          </p>
          <ul className={`${s.points} hero-enter`} style={delay(180)}>
            {hero.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <div className={`${s.ctas} hero-enter`} style={delay(240)}>
            <a href={hero.primary.href} className="btn btn-primary" data-magnet>
              {hero.primary.label}
            </a>
            <a href={hero.secondary.href} className="btn btn-secondary" data-magnet>
              {hero.secondary.label}
            </a>
          </div>
        </div>

        <div
          ref={visualRef}
          className={s.visual}
          data-hero-stack
          data-hover={hoveredCard ?? undefined}
        >
          {/* 后景白底主卡：三个版本（支持 PC 悬停微弹与点击直达） */}
          <div
            className={`${s.slot} ${s.slotPrimary}`}
            data-stack-card="primary"
            onPointerEnter={onCardEnter('primary')}
            onPointerLeave={onCardLeave('primary')}
          >
            <div className={s.floatPrimary}>
              <div className={`${s.card} ${s.cardPrimary} glow`} data-glow>
                <p className={s.cardTitle}>{hero.versionsTitle}</p>
                <ul className={s.rows}>
                  {plans.versions.map((version) => {
                    const Icon = versionIcons[version.id] ?? Layers
                    return (
                      <li key={version.id}>
                        <a href={`#plan-${version.id}`} className={s.rowLink}>
                          <span className={`plate ${s.rowPlate}`}>
                            <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                          </span>
                          <div className={s.rowText}>
                            <p className={s.rowName}>{version.name}</p>
                            <p className={s.rowDetail}>{version.difference}</p>
                          </div>
                          <ArrowUpRight className={s.rowArrow} size={15} strokeWidth={1.75} aria-hidden="true" />
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          </div>

          {/* 前景品牌深蓝浮卡：当月闭环（桌面端斜向错位叠压 + 青蓝流光脉冲） */}
          <div
            className={`${s.slot} ${s.slotCycle}`}
            data-stack-card="cycle"
            onPointerEnter={onCardEnter('cycle')}
            onPointerLeave={onCardLeave('cycle')}
          >
            <div className={s.floatCycle}>
              <div className={`${s.card} ${s.cardCycle} glow`} data-glow>
                <div className={s.cycleHead}>
                  <span className={s.liveDot} aria-hidden="true" />
                  <p className={s.cycleTitle}>{hero.cycleTitle}</p>
                </div>
                <ol className={s.cycle}>
                  <span className={s.cycleTrack} aria-hidden="true">
                    <span className={s.cycleBeam} />
                  </span>
                  {hero.cycle.map((step, index) => (
                    <li key={step} className={s.cycleStep} style={{ '--idx': index } as CSSProperties}>
                      <span className={s.cycleNode} aria-hidden="true" />
                      <span className={s.cycleName}>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
