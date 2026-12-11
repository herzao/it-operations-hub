import { useState } from 'react'

export function useStoredState<T>(key: string, fallback: T, isValid: (value: unknown) => value is T) {
  const storageKey = 'operations-hub:v1:' + key
  const [value, setValue] = useState(() => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
      return isValid(parsed) ? parsed : fallback
    } catch {
      return fallback
    }
  })
  function save(next: T) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      return false
    }
    setValue(next)
    return true
  }
  return [value, save] as const
}
