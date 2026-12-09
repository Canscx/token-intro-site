import type { ReactNode } from 'react'

type Tone = 'plain' | 'soft' | 'band'

type Props = {
  id: string
  title: string
  sub?: string
  tone?: Tone
  children: ReactNode
}

/** 板块外壳：统一的「左标题、右说明、下发丝线」头部。 */
export function Section({ id, title, sub, tone = 'plain', children }: Props) {
  const toneClass = tone === 'plain' ? '' : ` section-${tone}`
  return (
    <section id={id} className={`section${toneClass}`} aria-labelledby={`${id}-title`}>
      <div className="container">
        <header className="section-head" data-reveal>
          <h2 id={`${id}-title`} className="section-title">
            {title}
          </h2>
          {sub ? <p className="section-sub">{sub}</p> : null}
        </header>
        {children}
      </div>
    </section>
  )
}
