import { addons } from '../content/addons'
import { Section } from './Section'
import s from './Addons.module.css'

export function Addons() {
  const { overnight, services } = addons
  return (
    <Section id="addons" tone="soft" title={addons.title} sub={addons.sub}>
      <div className={s.block} data-reveal>
        <header className={s.blockHead}>
          <h3 className={s.blockTitle}>{overnight.title}</h3>
          <p className={s.blockNote}>{overnight.note}</p>
        </header>
        <div className={s.chart} role="group" aria-label="资金过夜比例与加收档位">
          {overnight.tiers.map((tier, index) => (
            <div key={tier.range} className={s.tier}>
              <p className={s.fee}>{tier.fee}</p>
              <div className={s.track}>
                {index === 0 ? (
                  <span className={s.giftLabel} style={{ left: `${overnight.giftMark}%` }}>
                    {overnight.giftLabel}
                  </span>
                ) : null}
                {tier.full ? (
                  <span className={s.dot} style={{ left: `${tier.from}%`, background: `var(--bar-${index + 1})` }} />
                ) : (
                  <span
                    className={s.range}
                    style={{ left: `${tier.from}%`, width: `${tier.to - tier.from}%`, background: `var(--bar-${index + 1})` }}
                  />
                )}
              </div>
              <p className={s.rangeText}>{tier.range}</p>
            </div>
          ))}
          <div className={s.axis} aria-hidden="true">
            <span />
            <div>
              <span>{overnight.axis[0]}</span>
              <span>{overnight.axis[1]}</span>
            </div>
            <span />
          </div>
        </div>
      </div>

      <div className={s.block} data-reveal>
        <header className={s.blockHead}>
          <h3 className={s.blockTitle}>{services.title}</h3>
          <p className={s.blockNote}>{services.note}</p>
        </header>
        <ul className={s.services}>
          {services.items.map((service) => (
            <li key={service.name} className={s.service}>
              <div>
                <h4 className={s.serviceName}>{service.name}</h4>
                <p className={s.price}>
                  <span className={s.priceNum}>{service.price}</span>
                  <span className={s.priceUnit}>{service.unit}</span>
                </p>
              </div>
              <div className={s.serviceDetail}>
                {service.detail.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
