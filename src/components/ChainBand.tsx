import { chain } from '../content/chain'
import { Section } from './Section'
import s from './ChainBand.module.css'

export function ChainBand() {
  return (
    <Section id="chain" tone="soft" title={chain.title} sub={chain.sub}>
      <div className={s.cols}>
        {chain.columns.map((column, index) => (
          <article key={column.label} className={s.col} data-reveal style={{ '--delay': `${index * 90}ms` } as React.CSSProperties}>
            <p className={s.label}>{column.label}</p>
            <h3 className={s.colTitle}>{column.title}</h3>
            {'groups' in column ? (
              <dl className={s.groups}>
                {column.groups.map((group) => (
                  <div key={group.title}>
                    <dt className={s.groupTitle}>{group.title}</dt>
                    <dd className={s.groupDetail}>{group.detail}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <>
                <p className={s.body}>{column.body}</p>
                <ul className={s.tags}>
                  {column.tags.map((tag) => (
                    <li key={tag} className="tag">
                      {tag}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </article>
        ))}
      </div>
      <div className={s.conclusion} data-reveal>
        <ul className={s.conclusionTags}>
          {chain.conclusion.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <p className={s.conclusionBody}>{chain.conclusion.body}</p>
      </div>
    </Section>
  )
}
