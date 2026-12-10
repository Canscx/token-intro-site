import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowUpRight, BadgeDollarSign, Layers, SlidersHorizontal, Sparkles } from 'lucide-react'
import { useTypewriter } from '../hooks/useTypewriter'
import { plans } from '../content/plans'
import { site } from '../content/site'
import { AI_BRAND_MAP, AI_BRANDS, type AiBrandId } from './AiBrandIcons'
import { HeroAiBackdrop } from './HeroAiBackdrop'
import s from './Hero.module.css'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const DESKTOP_WIDTH = '(min-width: 900px)'

/** 右上「多模型聚合」浮卡展示的 5 枚代表性原色微徽章，其余用 +N 徽章收束 */
const FEATURED_MODELS: readonly AiBrandId[] = ['deepseek', 'chatgpt', 'claude', 'gemini', 'minimax']
const EXTRA_MODEL_COUNT = AI_BRANDS.length - FEATURED_MODELS.length

const versionIcons: Record<string, typeof Layers> = {
  standard: BadgeDollarSign,
  premium: Layers,
  custom: SlidersHorizontal,
}
const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties

type StackCardKey = 'models' | 'primary' | 'cycle'

export function Hero() {
  const { hero } = site
  const { text, phase, caretStyle, replay } = useTypewriter(hero.title.accent)
  const showCaret = phase === 'typing' || phase === 'idle'

  const heroRef = useRef<HTMLElement>(null)
  const visualRef = useRef<HTMLDivElement>(null)
  const [hoveredCard, setHoveredCard] = useState<StackCardKey | null>(null)
  const [activeStep, setActiveStep] = useState<number | null>(null)
  const [sweepTrigger, setSweepTrigger] = useState(0)
  const [canSweep, setCanSweep] = useState(false)

  // 仅 PC 桌面端（精细鼠标 + 宽度 >= 900px + 未开启减少动态效果）启用三卡 3D 视差倾斜与扫光彩蛋
  useEffect(() => {
    const stage = visualRef.current
    if (!stage) return

    const fine = window.matchMedia(FINE_POINTER)
    const reduced = window.matchMedia(REDUCED_MOTION)
    const desktop = window.matchMedia(DESKTOP_WIDTH)
    const enabled = () => fine.matches && desktop.matches && !reduced.matches
    setCanSweep(enabled())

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
      const ok = enabled()
      setCanSweep(ok)
      if (!ok) {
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

  const onCardEnter = (card: StackCardKey) => (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return
    setHoveredCard(card)
  }

  const onCardLeave = (card: StackCardKey) => (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return
    setHoveredCard((current) => (current === card ? null : current))
  }

  const onStepEnter = (index: number) => (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return
    setActiveStep(index)
  }

  const onStepLeave = (index: number) => (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return
    setActiveStep((current) => (current === index ? null : current))
  }

  const onModelsClick = () => {
    if (canSweep) {
      setSweepTrigger((count) => count + 1)
    } else {
      document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section ref={heroRef} id="top" className={s.hero} aria-labelledby="hero-title">
      <HeroAiBackdrop containerRef={heroRef} sweepTrigger={sweepTrigger} />
      <div className={`container ${s.grid}`}>
        <div className={s.copy}>
          <h1 id="hero-title" className={`${s.title} hero-enter`} style={delay(60)}>
            <span>
              <span aria-hidden="true">
                {Array.from(hero.title.before).map((char, index) => (
                  <span key={index} className={s.char}>
                    {char}
                  </span>
                ))}
              </span>{' '}
              <em className={s.type} data-typewriter data-phase={phase} onClick={replay}>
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
              {/* 读屏与无障碍名：避免拆字 inline-block 在无障碍树里插空格 */}
              <span className="sr-only">{`${hero.title.before} ${hero.title.accent} ${hero.title.after}`}</span>
            </span>
            <span aria-hidden="true">
              {Array.from(hero.title.after).map((char, index) => (
                <span key={index} className={s.char}>
                  {char}
                </span>
              ))}
            </span>
          </h1>
          <p className={`${s.lead} hero-enter`} style={delay(120)}>
            {hero.lead}
          </p>
          <ul className={`${s.points} hero-enter`} style={delay(180)} data-hero-points>
            {hero.points.map((point, index) => (
              <li
                key={point}
                data-active={activeStep === index ? 'true' : undefined}
                onPointerEnter={onStepEnter(index)}
                onPointerLeave={onStepLeave(index)}
              >
                <span className={s.pointDot} aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          ref={visualRef}
          className={s.visual}
          data-hero-stack
          data-hover={hoveredCard ?? undefined}
          data-linked-cycle={activeStep !== null && hoveredCard !== 'cycle' ? 'true' : undefined}
        >
          {/* 前景右上微倾白卡：多模型聚合（悬停舒展图标，桌面端点击重播首屏柔光扫屏彩蛋） */}
          <div
            className={`${s.slot} ${s.slotModels}`}
            data-stack-card="models"
            onPointerEnter={onCardEnter('models')}
            onPointerLeave={onCardLeave('models')}
          >
            <div className="hero-enter" style={delay(100)}>
              <div className={s.floatModels}>
                <button
                  type="button"
                  className={`${s.card} ${s.cardModels} glow`}
                  data-glow
                  data-models-trigger
                  aria-label={hero.modelsReplayLabel}
                  onClick={onModelsClick}
                >
                  <span className={s.modelsHead}>
                    <span className={s.cardTitleInline}>{hero.modelsTitle}</span>
                    <span className={s.modelsTag}>
                      <Sparkles className={s.modelsSpark} size={11} strokeWidth={2} aria-hidden="true" />
                      {hero.modelsBadge}
                    </span>
                  </span>
                  <span className={s.avatarRow} aria-hidden="true">
                    {FEATURED_MODELS.map((brandId, index) => {
                      const Icon = AI_BRAND_MAP[brandId].Icon
                      return (
                        <span key={brandId} className={s.avatar} style={{ '--i': index } as CSSProperties}>
                          <Icon className={s.avatarIcon} />
                        </span>
                      )
                    })}
                    <span className={`${s.avatar} ${s.avatarMore}`} style={{ '--i': FEATURED_MODELS.length } as CSSProperties}>
                      +{EXTRA_MODEL_COUNT}
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* 中景居中大白主卡：三个版本（支持 PC 悬停微弹与点击直达） */}
          <div
            className={`${s.slot} ${s.slotPrimary}`}
            data-stack-card="primary"
            onPointerEnter={onCardEnter('primary')}
            onPointerLeave={onCardLeave('primary')}
          >
            <div className="hero-enter" style={delay(180)}>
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
          </div>

          {/* 前景左下微倾白卡：当月闭环（纯白轻盈浮卡 + 青蓝流光脉冲） */}
          <div
            className={`${s.slot} ${s.slotCycle}`}
            data-stack-card="cycle"
            onPointerEnter={onCardEnter('cycle')}
            onPointerLeave={onCardLeave('cycle')}
          >
            <div className="hero-enter" style={delay(260)}>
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
                      <li
                        key={step}
                        className={s.cycleStep}
                        data-active={activeStep === index ? 'true' : undefined}
                        style={{ '--idx': index } as CSSProperties}
                        onPointerEnter={onStepEnter(index)}
                        onPointerLeave={onStepLeave(index)}
                      >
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
      </div>
    </section>
  )
}
