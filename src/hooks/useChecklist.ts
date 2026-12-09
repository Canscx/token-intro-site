import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'token-intro-checklist'

function read(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((v): v is number => Number.isInteger(v)) : []
  } catch {
    return []
  }
}

/** 准入材料准备进度：记住勾选的条目。 */
export function useChecklist() {
  const [checked, setChecked] = useState<number[]>(read)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked))
    } catch {
      /* 隐私模式下忽略 */
    }
  }, [checked])

  const toggle = useCallback((index: number) => {
    setChecked((current) => (current.includes(index) ? current.filter((v) => v !== index) : [...current, index]))
  }, [])

  const reset = useCallback(() => setChecked([]), [])

  return { checked, toggle, reset }
}
