import { FilePenLine, FileText, MessageCircle, PackageCheck, Search, Settings } from 'lucide-react'
import { cooperation, type ProcessIcon } from '../content/process'
import { Section } from './Section'
import s from './Process.module.css'

const icons: Record<ProcessIcon, typeof Search> = {
  chat: MessageCircle,
  search: Search,
  file: FileText,
  pen: FilePenLine,
  settings: Settings,
  package: PackageCheck,
}

export function Process() {
  return (
    <Section id="process" title={cooperation.title} sub={cooperation.sub}>
      <ol className={s.steps} data-reveal>
        {cooperation.steps.map((step, index) => {
          const Icon = icons[step.icon]
          return (
            <li key={step.no} className={s.step} style={{ '--k': index } as React.CSSProperties}>
              <span className={s.no}>{step.no}</span>
              <span className={s.plate}>
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className={s.stepName}>{step.name}</h3>
              <p className={s.stepDetail}>{step.detail}</p>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}
