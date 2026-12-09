import { deliverables } from '../content/deliverables'
import { Section } from './Section'
import s from './Deliverables.module.css'

export function Deliverables() {
  return (
    <Section id="deliverables" tone="soft" title={deliverables.title} sub={deliverables.sub}>
      <div className={s.grid}>
        <ul className={s.software} data-reveal>
          {deliverables.software.map((item, index) => (
            <li key={item.title} className={s.item}>
              <span className={s.no}>{String(index + 1).padStart(2, '0')}</span>
              <h3 className={s.itemTitle}>{item.title}</h3>
              <p className={s.itemDetail}>{item.detail}</p>
            </li>
          ))}
        </ul>
        <aside className={s.token} data-reveal style={{ '--delay': '80ms' } as React.CSSProperties}>
          <div className={s.tokenHead}>
            <h3 className={s.tokenTitle}>{deliverables.token.title}</h3>
            <span className={s.tokenNote}>{deliverables.token.note}</span>
          </div>
          <p className={s.tokenSub}>{deliverables.token.sub}</p>
          <ul className={s.tokenList}>
            {deliverables.token.items.map((item) => (
              <li key={item.title}>
                <h4 className={s.tokenItemTitle}>{item.title}</h4>
                <p className={s.tokenItemDetail}>{item.detail}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </Section>
  )
}
