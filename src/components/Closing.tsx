import { useRef } from 'react'
import { site } from '../content/site'
import { HeroAiBackdrop } from './HeroAiBackdrop'
import s from './Closing.module.css'

type Segment = { text: string; accent: boolean }

function splitHighlights(line: string, highlights: readonly string[]): Segment[] {
  let parts: Segment[] = [{ text: line, accent: false }]
  for (const term of highlights) {
    if (!term) continue
    parts = parts.flatMap((part) => {
      if (part.accent || !part.text.includes(term)) return [part]
      const pieces = part.text.split(term)
      const next: Segment[] = []
      pieces.forEach((piece, index) => {
        if (piece) next.push({ text: piece, accent: false })
        if (index < pieces.length - 1) next.push({ text: term, accent: true })
      })
      return next
    })
  }
  return parts
}

export function Closing() {
  const { closing, brand } = site
  const sectionRef = useRef<HTMLElement>(null)
  const pillars = brand.motto.split(/\s*·\s*/).filter(Boolean)

  return (
    <section ref={sectionRef} id="closing" className={s.section} aria-labelledby="closing-title">
      <div className={s.atmosphere} aria-hidden="true">
        <div className={s.glow} />
        <div className={s.dots} />
      </div>

      {/* PC 端鼠标探照灯显露 AI 生态 Logo，中央文字及周围一圈通过纯透明羽化镂空自然避让 */}
      <HeroAiBackdrop
        containerRef={sectionRef}
        scope="closing"
        autoSweep={false}
        rows={4}
        featherZoneSelector="[data-closing-content]"
      />

      <div className={`container ${s.inner}`} data-reveal data-closing-content>
        <p className={s.kicker} data-feather-box>
          <span className={s.dot} aria-hidden="true" />
          {closing.title}
        </p>

        <h2 id="closing-title" className={s.headline}>
          <span className="sr-only">{closing.body.join('，')}</span>
          {closing.body.map((line) => {
            const segments = splitHighlights(line, closing.highlights)
            let charSeq = 0
            return (
              <span key={line} className={s.line} aria-hidden="true">
                {segments.flatMap((segment) => {
                  const needsBreak = Boolean(closing.mobileBreakBefore && segment.text === closing.mobileBreakBefore)
                  const chars = Array.from(segment.text).map((char) => {
                    const key = charSeq++
                    if (char === ' ') {
                      return (
                        <span key={key} className={s.space}>
                          {'\u00A0'}
                        </span>
                      )
                    }
                    return (
                      <span
                        key={key}
                        className={segment.accent ? `${s.char} ${s.charAccent}` : s.char}
                      >
                        {char}
                      </span>
                    )
                  })
                  return needsBreak ? [<br key={`br-${charSeq}`} className={s.mobileBreak} />, ...chars] : chars
                })}
              </span>
            )
          })}
        </h2>

        <ul className={s.pillars} aria-label="核心理念" data-feather-box>
          {pillars.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
