import { useState } from 'react'
import { Check, Route } from 'lucide-react'
import { plans } from '../content/plans'
import { Section } from './Section'
import s from './Plans.module.css'

export function Plans() {
  const [open, setOpen] = useState(false)

  return (
    <Section id="plans" title={plans.title} sub={plans.sub}>
      <div className={s.versions}>
        {plans.versions.map((version, index) => {
          // 上一档的内容用一句话概括，这里只列本档自己新增的
          const base = version.base ? plans.versions.find((previous) => previous.id === version.base) : null
          return (
            <article
              key={version.id}
              id={`plan-${version.id}`}
              className={`${s.version} ${s[version.id]} glow`}
              data-version={version.id}
              data-glow
              data-reveal
              style={{ '--delay': `${index * 90}ms` } as React.CSSProperties}
            >
              <header className={s.head}>
                <h3 className={s.name}>{version.name}</h3>
                <p className={s.product}>{version.product}</p>
                <p className={s.field}>版本区别</p>
                <p className={s.difference}>{version.difference}</p>
              </header>
              <div className={s.body}>
                <div>
                  <p className={s.field}>交付内容</p>
                  <ul className={s.items}>
                    {base ? (
                      <li className={s.inherited}>
                        <Check size={16} strokeWidth={2} aria-hidden="true" />
                        <span>{base.name}的全部内容</span>
                      </li>
                    ) : null}
                    {version.own.map((item) => (
                      <li key={item}>
                        <Check size={16} strokeWidth={2} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className={s.cycle}>
                  <Route size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span className={s.cycleLabel}>交付周期</span>
                  <span className={s.cycleText}>{version.cycle}</span>
                </p>
              </div>
            </article>
          )
        })}
      </div>

      <button
        type="button"
        className={`btn btn-secondary ${s.toggle}`}
        aria-expanded={open}
        aria-controls="plans-details"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? plans.detailToggle.hide : plans.detailToggle.show}
      </button>

      <div id="plans-details" className={s.details} hidden={!open}>
        {plans.versions.map((version) => (
          <section key={version.id} className={s.detail}>
            <h3 className={s.detailName}>{version.name}</h3>
            <p className={s.detailText}>{version.detail}</p>
          </section>
        ))}
      </div>
    </Section>
  )
}
