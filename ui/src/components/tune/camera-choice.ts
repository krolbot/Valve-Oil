import type { Webcam } from '../../screens/Home'

/** Home's first chosen camera (CameraDeck's `vo-home-cams`) when it still exists, else the first camera. */
export function motionCamera(cams: Webcam[], saved: string | null): Webcam | null {
  let names: unknown = []
  try {
    names = JSON.parse(saved ?? '[]')
  } catch {
    names = []
  }
  const first = Array.isArray(names) ? names.find((n): n is string => typeof n === 'string' && cams.some((c) => c.name === n)) : undefined
  return cams.find((c) => c.name === first) ?? cams[0] ?? null
}

/** The cameras Valve Oil UI can show, as Home's camera card picks them: enabled, and streaming MJPEG. */
export const streamingWebcams = (list: Webcam[]) => list.filter((w) => w.enabled !== false && /mjpeg|uv4l|ipstream|stream/i.test(w.service + w.stream_url))

export type WebcamEnv = {
  /** Moonraker's server.webcams.list. */
  list(): Promise<Webcam[]>
  /** Keeps the list for the next page, as Home does. */
  save(list: Webcam[]): void
  connected(): boolean
}

/**
 * Tune's camera list, shared by every tab and read once per connection rather than on each tab's mount. It's read
 * again after a Klipper restart or a camera change, at once while a Tune tab shows a camera, else when one next does.
 */
export class WebcamStore {
  private cams: Webcam[]
  private stale = true
  private loading = false
  private listeners = new Set<() => void>()

  constructor(
    private env: WebcamEnv,
    initial: Webcam[],
  ) {
    this.cams = initial
  }

  get = () => this.cams

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    this.load()
    return () => void this.listeners.delete(fn)
  }

  /** The list may have changed: Klipper restarted, a camera was edited, or the connection came back. */
  changed() {
    this.stale = true
    this.load()
  }

  private load() {
    if (!this.stale || this.loading || !this.listeners.size || !this.env.connected()) return
    this.stale = false
    this.loading = true
    this.env
      .list()
      .then(
        (all) => {
          const list = streamingWebcams(all)
          this.env.save(list)
          return list
        },
        () => [] as Webcam[],
      )
      .then((list) => {
        this.loading = false
        this.cams = list
        for (const fn of this.listeners) fn()
        // A change that came in meanwhile reads it again.
        this.load()
      })
  }
}
