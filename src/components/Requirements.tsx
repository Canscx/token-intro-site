import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Ban, Check, TriangleAlert } from 'lucide-react'
import { requirements } from '../content/requirements'
import { useChecklist } from '../hooks/useChecklist'
import { AI_BRAND_MAP, AI_BRANDS, type AiBrandId } from './AiBrandIcons'
import { Section } from './Section'
import s from './Requirements.module.css'

const bankIcons = { ok: Check, warn: TriangleAlert, bad: Ban }
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

type TodoPop = {
  id: number
  row: number
  brandId: AiBrandId
  kind: 'check' | 'uncheck'
  dx: number
  rot: number
}

type CelebrationPop = {
  id: number
  row: number
  brandId: AiBrandId
  dx: number
  peak: number
  rot: number
  delay: number
}

function pickRandomBrand(exclude: AiBrandId | null): AiBrandId {
  const pool = exclude ? AI_BRANDS.filter((b) => b.id !== exclude) : AI_BRANDS
  return pool[Math.floor(Math.random() * pool.length)].id
}

function pickDistinctBrands(count: number): AiBrandId[] {
  const ids = AI_BRANDS.map((b) => b.id)
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids.slice(0, count)
}

export function Requirements() {
  const { checked, toggle, reset } = useChecklist()
  const total = requirements.items.length

  const [pops, setPops] = useState<TodoPop[]>([])
  const [celebration, setCelebration] = useState<CelebrationPop[]>([])
  const seqRef = useRef(0)
  const lastBrandRef = useRef<AiBrandId | null>(null)
  const timersRef = useRef<number[]>([])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
    }
  }, [])

  const scheduleCleanup = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id)
      fn()
    }, ms)
    timersRef.current.push(id)
  }

  const onToggleItem = (index: number) => {
    const wasChecked = checked.includes(index)
    const nextCount = wasChecked ? checked.length - 1 : checked.length + 1
    toggle(index)

    if (typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION).matches) return

    const brandId = pickRandomBrand(lastBrandRef.current)
    lastBrandRef.current = brandId
    const id = ++seqRef.current
    const kind: 'check' | 'uncheck' = wasChecked ? 'uncheck' : 'check'
    // 横向偏移偏向复选框右侧安全区，避免窄屏贴左边缘越界
    const dx = kind === 'check' ? Math.round(-4 + Math.random() * 22) : Math.round(2 + Math.random() * 18)
    const rot = Math.round((Math.random() - 0.5) * 24)

    setPops((current) => [...current, { id, row: index, brandId, kind, dx, rot }])
    scheduleCleanup(() => {
      setPops((current) => current.filter((item) => item.id !== id))
    }, 820)

    // 全部 13 项准备材料恰好勾满时，在最后点中的复选框上方就近向右扇形绽放 6 枚不同 AI 图标迷你庆祝
    if (!wasChecked && nextCount === total) {
      const picks = pickDistinctBrands(6)
      const batchId = ++seqRef.current * 100
      const offsets = [-2, 22, 46, 70, 94, 118]
      const burst: CelebrationPop[] = picks.map((idKey, i) => ({
        id: batchId + i,
        row: index,
        brandId: idKey,
        dx: offsets[i] + Math.round((Math.random() - 0.5) * 6),
        peak: -(34 + Math.round(Math.random() * 18)),
        rot: Math.round((i - 2.5) * 8),
        delay: i * 40,
      }))
      setCelebration(burst)
      scheduleCleanup(() => {
        setCelebration((current) => (current === burst ? [] : current))
      }, 1250)
    }
  }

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
            {requirements.items.map((text, index) => {
              const rowPops = pops.filter((p) => p.row === index)
              const rowCelebration = celebration.filter((c) => c.row === index)
              return (
                <li key={text}>
                  <label className={s.item} data-checked={checked.includes(index)}>
                    <span className={s.boxWrap}>
                      <input
                        type="checkbox"
                        className={s.input}
                        checked={checked.includes(index)}
                        onChange={() => onToggleItem(index)}
                      />
                      <span className={s.box} aria-hidden="true">
                        <Check size={14} strokeWidth={3} />
                      </span>
                      {rowPops.map((pop) => {
                        const brand = AI_BRAND_MAP[pop.brandId]
                        const Icon = brand.Icon
                        return (
                          <span
                            key={pop.id}
                            className={s.popBadge}
                            data-todo-pop={pop.kind}
                            data-brand={pop.brandId}
                            aria-hidden="true"
                            style={
                              {
                                '--dx': `${pop.dx}px`,
                                '--rot': `${pop.rot}deg`,
                              } as CSSProperties
                            }
                          >
                            <Icon className={brand.standaloneWordmark ? `${s.popIcon} ${s.popIconWide}` : s.popIcon} />
                          </span>
                        )
                      })}
                      {rowCelebration.length > 0 ? (
                        <span className={s.celebrateHost} data-todo-celebrate aria-hidden="true">
                          {rowCelebration.map((item) => {
                            const brand = AI_BRAND_MAP[item.brandId]
                            const Icon = brand.Icon
                            return (
                              <span
                                key={item.id}
                                className={s.celebrateBadge}
                                style={
                                  {
                                    '--dx': `${item.dx}px`,
                                    '--peak': `${item.peak}px`,
                                    '--rot': `${item.rot}deg`,
                                    '--delay': `${item.delay}ms`,
                                  } as CSSProperties
                                }
                              >
                                <Icon className={brand.standaloneWordmark ? `${s.popIcon} ${s.popIconWide}` : s.popIcon} />
                              </span>
                            )
                          })}
                        </span>
                      ) : null}
                    </span>
                    <span className={s.itemNo}>{String(index + 1).padStart(2, '0')}</span>
                    <span className={s.itemText}>{text}</span>
                  </label>
                </li>
              )
            })}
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
