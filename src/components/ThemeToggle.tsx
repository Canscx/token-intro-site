import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import s from './ThemeToggle.module.css'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  const label = dark ? '切换到浅色模式' : '切换到深色模式'
  return (
    <button type="button" className={s.toggle} onClick={toggle} aria-label={label} aria-pressed={dark} title={label}>
      <Sun className={`${s.icon} ${s.sun}`} size={20} strokeWidth={1.75} aria-hidden="true" />
      <Moon className={`${s.icon} ${s.moon}`} size={20} strokeWidth={1.75} aria-hidden="true" />
    </button>
  )
}
