import { ArrowUpRight, Check, KeyRound, LayoutGrid, Users } from 'lucide-react'
import { site } from '../content/site'
import { Section } from './Section'
import s from './Platforms.module.css'

const platformIcons = { admin: LayoutGrid, agent: Users, tenant: KeyRound }

export function Platforms() {
  const { platforms, closing } = site
  return (
    <Section id="platforms" tone="band" title={platforms.title} sub={platforms.sub}>
      <ul className={s.points} data-reveal>
        {platforms.points.map((point) => (
          <li key={point}>
            <Check size={16} strokeWidth={2} aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>

      <div className={s.cards} data-reveal>
        {platforms.items.map((platform) => {
          const Icon = platformIcons[platform.id as keyof typeof platformIcons] ?? LayoutGrid
          return (
            <a
              key={platform.id}
              className={`${s.card} glow`}
              data-glow
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${platform.action}（新窗口打开）`}
            >
              <span className={s.plate}>
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className={s.name}>{platform.name}</span>
              <span className={s.url}>{platform.url.replace(/^https?:\/\//, '')}</span>
              <span className={s.action} aria-hidden="true">
                {platform.action}
                <ArrowUpRight size={18} strokeWidth={2} />
              </span>
            </a>
          )
        })}
      </div>
      <p className={s.note} data-reveal>
        {platforms.note}
      </p>

      <div className={s.closing} data-reveal>
        <p className={s.closingTitle}>{closing.title}</p>
        <p className={s.closingBody}>
          {closing.body.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      </div>
    </Section>
  )
}
