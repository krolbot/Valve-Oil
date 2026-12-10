// Whether the page is in view, for System's, the console's and the SSH console's background work, and a debounced
// value for searches that filter long lists.
import { useEffect, useState } from 'react'

/** The browser tab is hidden or minimized. */
export const pageHidden = () => typeof document !== 'undefined' && document.hidden

/** Calls `fn` each time the page comes back into view; returns the way to stop. */
export function onPageShown(fn: () => void): () => void {
  if (typeof document === 'undefined') return () => {}
  const listener = () => {
    if (!document.hidden) fn()
  }
  document.addEventListener('visibilitychange', listener)
  return () => document.removeEventListener('visibilitychange', listener)
}

/** `value`, once it has stayed the same for `ms`; an empty value goes through at once. */
export function useDebounced<T>(value: T, ms = 150): T {
  const [settled, setSettled] = useState(value)
  const now = !value
  useEffect(() => {
    if (now) return setSettled(value)
    const timer = setTimeout(() => setSettled(value), ms)
    return () => clearTimeout(timer)
  }, [value, ms, now])
  return now ? value : settled
}
