import { Code2, Layers, Server } from 'lucide-react'
import { businesses, type BusinessIcon } from '../content/businesses'
import { Section } from './Section'
import s from './BusinessModels.module.css'

const icons: Record<BusinessIcon, typeof Layers> = { layers: Layers, server: Server, code: Code2 }

export function BusinessModels() {
  return (
    <Section id="models" title={businesses.title} sub={businesses.sub}>
      <div className={s.list}>
        {businesses.items.map((item) => {
          const Icon = icons[item.icon]
          return (
            <article key={item.id} className={s.row} data-reveal>
              <div className={s.nameCol}>
                <p className={s.label}>
                  <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                  {item.label}
                </p>
                <h3 className={s.name}>{item.name}</h3>
                <p className={s.headline}>{item.headline}</p>
              </div>
              <div className={s.how}>
                <p className={s.field}>怎么做业务</p>
                <p className={s.text}>{item.how}</p>
              </div>
              <div className={s.revenue}>
                <p className={s.field}>收入路径</p>
                <p className={s.revenueName}>{item.revenue.name}</p>
                <p className={s.revenueDetail}>{item.revenue.detail}</p>
              </div>
              {item.flow ? (
                <ol className={s.flow} aria-label="软件项目交付流程">
                  {item.flow.map((step, index) => (
                    <li key={step}>
                      <span className={s.stepNo}>{index + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              ) : null}
            </article>
          )
        })}
      </div>

      <aside className={s.highlight} data-reveal aria-label="AI 研发提效">
        <div>
          <h3 className={s.highlightTitle}>{businesses.highlight.title}</h3>
          <p className={s.highlightBody}>{businesses.highlight.body}</p>
        </div>
        <div className={s.stat}>
          <p className={s.from}>{businesses.highlight.from}</p>
          <p className={s.to}>
            1 人<em> + AI 协同</em>
          </p>
          <p className={s.note}>{businesses.highlight.note}</p>
        </div>
      </aside>
    </Section>
  )
}
