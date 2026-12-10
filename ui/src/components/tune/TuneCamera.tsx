// The printer's camera on Tune's tabs, so the toolhead and bed can be watched while a calibration moves them. It shows
// the camera Home shows first, else the first camera, and nothing on a printer without one.
import { memo, useState, useSyncExternalStore } from 'react'
import { readLocal, saveLocal } from '../../lib/browser'
import { client, onKlippyReady } from '../../state/printer'
import { CameraView, type Webcam } from '../../screens/Home'
import { motionCamera, WebcamStore } from './camera-choice'

// Home keeps the list it last read here, so a camera shows from the start.
const WEBCAMS_KEY = 'vo-webcams'

function savedWebcams(): Webcam[] {
  try {
    const v = JSON.parse(readLocal(WEBCAMS_KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((c) => c && typeof c.name === 'string' && typeof c.stream_url === 'string') : []
  } catch {
    return []
  }
}

let store: WebcamStore | null = null
function webcams() {
  if (!store) {
    const s = new WebcamStore(
      {
        list: () => client.call<{ webcams: Webcam[] }>('server.webcams.list').then((r) => r.webcams),
        save: (list) => saveLocal(WEBCAMS_KEY, JSON.stringify(list)),
        connected: () => client.state === 'open',
      },
      savedWebcams(),
    )
    client.onState((c) => c === 'open' && s.changed())
    onKlippyReady(() => s.changed())
    client.on('notify_webcams_changed', () => s.changed())
    store = s
  }
  return store
}

/** The camera Tune shows, or none. Home's choice is read once per mount. */
export function useTuneCamera() {
  const s = webcams()
  const cams = useSyncExternalStore(s.subscribe, s.get)
  const [saved] = useState(() => readLocal('vo-home-cams'))
  return motionCamera(cams, saved)
}

/**
 * `card` frames it as a card, as on Bed and Probe; Motion sets it in its own panel. `tall` lets it grow to nearly the
 * screen's height instead of a third of it, where it has a column of its own on a wide screen.
 */
export const TuneCamera = memo(function TuneCamera({ card, tall }: { card?: boolean; tall?: boolean }) {
  const cam = useTuneCamera()
  if (!cam) return null
  const view = (
    <div className={`tune-cam ${tall ? 'tune-cam-tall' : ''}`}>
      <CameraView cam={cam} fit />
    </div>
  )
  return card ? <section className="card p-2.5!">{view}</section> : view
})
