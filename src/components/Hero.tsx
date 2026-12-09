import type { CSSProperties } from 'react'
import { Code2, Coins, Server } from 'lucide-react'
import { useTypewriter } from '../hooks/useTypewriter'
import { site } from '../content/site'
import s from './Hero.module.css'

const revenueIcons = [Coins, Server, Code2]
const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties

export function Hero() {
  const { hero } = site
  const { text, phase } = useTypewriter(hero.title.accent)
  const showCaret = phase === 'typing' || phase === 'idle' || phase === 'fading'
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
                  {text}
                  {showCaret ? <i className={s.caret} data-caret={phase} aria-hidden="true" /> : null}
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
            <a href={hero.primary.href} className="btn btn-primary">
              {hero.primary.label}
            </a>
            <a href={hero.secondary.href} className="btn btn-secondary">
              {hero.secondary.label}
            </a>
          </div>
        </div>

        <div className={`${s.visual} hero-enter`} style={delay(160)}>
          <div className={s.card}>
            <p className={s.cardTitle}>{hero.revenueTitle}</p>
            <ul className={s.revenues}>
              {hero.revenues.map((revenue, index) => {
                const Icon = revenueIcons[index] ?? Coins
                return (
                  <li key={revenue.name}>
                    <span className="plate">
                      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div>
                      <p className={s.revName}>{revenue.name}</p>
                      <p className={s.revDetail}>{revenue.detail}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
          <div className={`${s.card} ${s.cardDark}`}>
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
