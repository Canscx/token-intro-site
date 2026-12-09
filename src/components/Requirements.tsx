import { Ban, Check, TriangleAlert } from 'lucide-react'
import { requirements } from '../content/requirements'
import { useChecklist } from '../hooks/useChecklist'
import { Section } from './Section'
import s from './Requirements.module.css'

const bankIcons = { ok: Check, warn: TriangleAlert, bad: Ban }

export function Requirements() {
  const { checked, toggle, reset } = useChecklist()
  const total = requirements.items.length

  return (
    <Section id="requirements" tone="soft" title={requirements.title} sub={requirements.sub}>
      <div className={s.grid}>
        <div data-reveal>
          <div className={s.progress}>
            <p className={s.progressText} aria-live="polite">
              已准备 <b>{checked.length}</b> / {total} 项
            </p>
            <button type="button" className={s.reset} onClick={reset} disabled={checked.length === 0}>
              重置
            </button>
          </div>
          <ul className={s.list}>
            {requirements.items.map((text, index) => (
              <li key={text}>
                <label className={s.item} data-checked={checked.includes(index)}>
                  <input
                    type="checkbox"
                    className={s.input}
                    checked={checked.includes(index)}
                    onChange={() => toggle(index)}
                  />
                  <span className={s.box} aria-hidden="true">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  <span className={s.itemNo}>{String(index + 1).padStart(2, '0')}</span>
                  <span className={s.itemText}>{text}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className={s.hint}>
            {requirements.templateHint}：<a href="#resources">{requirements.templateLink}</a>
          </p>
        </div>

        <aside className={s.banks} data-reveal style={{ '--delay': '80ms' } as React.CSSProperties}>
          <h3 className={s.banksTitle}>{requirements.banks.title}</h3>
          {requirements.banks.groups.map((group) => {
            const Icon = bankIcons[group.level]
            return (
              <div key={group.title} className={s.bank} data-level={group.level}>
                <span className={s.bankIcon}>
                  <Icon size={16} strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <h4 className={s.bankTitle}>{group.title}</h4>
                  <p className={s.bankText}>{group.text}</p>
                </div>
              </div>
            )
          })}
        </aside>
      </div>
    </Section>
  )
}
