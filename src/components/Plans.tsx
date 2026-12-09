import { Check, Gift, X } from 'lucide-react'
import { plans } from '../content/plans'
import { Section } from './Section'
import s from './Plans.module.css'

const widths = ['21%', '22%', '31%', '26%']

export function Plans() {
  return (
    <Section id="plans" title={plans.title} sub={plans.sub}>
      <div data-reveal>
        <table className={s.table}>
          <caption className="sr-only">三种合作版本的费率、方案定位、核心权益与业务范围对比</caption>
          <colgroup>
            {widths.map((width) => (
              <col key={width} style={{ width }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {plans.columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {plans.tiers.map((tier) => (
              <tr key={tier.id} className={tier.featured ? s.featured : undefined}>
                <th scope="row" className={s.tier}>
                  <span className={s.tierName}>{tier.name}</span>
                  <span className={s.rate}>{tier.rate}</span>
                  <span className={s.rateNote}>{tier.rateNote}</span>
                </th>
                <td data-label="方案定位">
                  <p className={s.position}>{tier.position}</p>
                  <p className={s.fit}>{tier.fit}</p>
                </td>
                <td data-label="核心权益">
                  {tier.benefits.base ? <p className={s.base}>{tier.benefits.base}</p> : null}
                  <ul className={s.benefits}>
                    {tier.benefits.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </td>
                <td data-label="业务范围" className={tier.scope.included ? s.scopeIn : s.scope}>
                  <ul>
                    {tier.scope.items.map((item) => (
                      <li key={item}>
                        {tier.scope.included ? (
                          <Check size={18} strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <X size={18} strokeWidth={2} aria-hidden="true" />
                        )}
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className={s.gift} data-reveal>
        <span className={s.giftIcon}>
          <Gift size={18} strokeWidth={1.75} aria-hidden="true" />
        </span>
        {plans.gift}
      </p>
    </Section>
  )
}
