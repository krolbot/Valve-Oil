// Whether anyone can see a part of the page, with the tab shown and the element on screen. Live streams and
// animations stop when nobody can, so a tab left open in the background doesn't keep the printer streaming.
import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react'

function subscribeVisibility(fn: () => void) {
  document.addEventListener('visibilitychange', fn)
  return () => document.removeEventListener('visibilitychange', fn)
}

/** False while the browser tab is hidden (another tab, minimized, a locked phone). */
export function usePageVisible() {
  return useSyncExternalStore(
    subscribeVisibility,
    () => !document.hidden,
    () => true,
  )
}

/**
 * Whether the element is on screen, or within `margin` of it, so what it shows is ready as it scrolls in. True until
 * the browser first says, and where it can't say.
 */
export function useOnScreen(ref: RefObject<Element | null>, margin = '100px') {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((entries) => setOn(entries[entries.length - 1].isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return on
}

/**
 * Stops an image's download. Taking an `<img>` out of the page doesn't, as Chrome keeps a camera's MJPEG stream open
 * until the image is garbage collected. Removing `src` ends it at once without an error event.
 */
export function stopImage(el: HTMLImageElement | null) {
  el?.removeAttribute('src')
}
