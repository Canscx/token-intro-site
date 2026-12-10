import type { CSSProperties } from 'react'
import { BadgeDollarSign, Layers, SlidersHorizontal } from 'lucide-react'
import { useTypewriter } from '../hooks/useTypewriter'
import { plans } from '../content/plans'
import { site } from '../content/site'
import s from './Hero.module.css'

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
  return (
    <section id="top" className={s.hero} aria-labelledby="hero-title">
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

        <div className={`${s.visual} hero-enter`} style={delay(160)}>
          <div className={`${s.card} glow`} data-glow>
            <p className={s.cardTitle}>{hero.versionsTitle}</p>
            <ul className={s.rows}>
              {plans.versions.map((version) => {
                const Icon = versionIcons[version.id] ?? Layers
                return (
                  <li key={version.id}>
                    <span className="plate">
                      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div>
                      <p className={s.rowName}>{version.name}</p>
                      <p className={s.rowDetail}>{version.difference}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
          <div className={`${s.card} glow`} data-glow>
            <p className={s.cardTitle}>{hero.cycleTitle}</p>
            <ol className={s.cycle}>
              {hero.cycle.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
