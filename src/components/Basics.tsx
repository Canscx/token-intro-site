import { useState } from 'react'
import { BadgeDollarSign, Cpu, Layers, Route, Server, Zap } from 'lucide-react'
import { basics, type BasicsIcon } from '../content/basics'
import { Section } from './Section'
import s from './Basics.module.css'

const icons: Record<BasicsIcon, typeof Server> = {
  server: Server,
  zap: Zap,
  cpu: Cpu,
  token: BadgeDollarSign,
  route: Route,
  layers: Layers,
}

export function Basics() {
  // 链路药丸与概念卡联动：记下鼠标所在的序号（只在鼠标指针进入时设置）
  const [active, setActive] = useState<number | null>(null)
  const enter = (index: number) => (event: React.PointerEvent) => {
    if (event.pointerType === 'mouse') setActive(index)
  }
  const leave = (event: React.PointerEvent) => {
    if (event.pointerType === 'mouse') setActive(null)
  }

  return (
    <Section id="basics" tone="soft" title={basics.title} sub={basics.sub}>
      <div className={s.conclusion} data-reveal>
        <p className={s.conclusionLabel}>
          <BadgeDollarSign size={20} strokeWidth={1.75} aria-hidden="true" />
          {basics.conclusion.label}
        </p>
        <p className={s.conclusionBody}>{basics.conclusion.body}</p>
      </div>

      <ul className={s.cards}>
        {basics.items.map((item, index) => {
          const Icon = icons[item.icon]
          return (
            <li
              key={item.id}
              className={`${s.card} glow`}
              data-glow
              data-active={active === index ? '' : undefined}
              data-reveal
              style={{ '--delay': `${(index % 3) * 90}ms` } as React.CSSProperties}
              onPointerEnter={enter(index)}
              onPointerLeave={leave}
            >
              <h3 className={s.cardHead}>
                <Icon
                  className={index % 2 === 0 ? s.iconBlue : s.iconCyan}
                  size={22}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{item.concept}</span>
              </h3>
              <dl className={s.pair}>
                <div>
                  <dt>运输类比</dt>
                  <dd className={s.analogy}>{item.analogy}</dd>
                </div>
                <div>
                  <dt>含义</dt>
                  <dd className={s.meaning}>{item.meaning}</dd>
                </div>
              </dl>
            </li>
          )
        })}
      </ul>

      <div className={s.chainBand} data-reveal>
        <Route size={20} strokeWidth={1.75} aria-hidden="true" />
        <ol className={s.chain} aria-label="六个概念的关系">
          {basics.chain.map((name, index) => (
            <li
              key={name}
              data-active={active === index ? '' : undefined}
              onPointerEnter={enter(index)}
              onPointerLeave={leave}
            >
              <span>{name}</span>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
