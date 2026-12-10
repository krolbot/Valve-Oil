import { describe, expect, it } from 'vitest'
import { motionCamera, WebcamStore } from './camera-choice'
import type { Webcam } from '../../screens/Home'

const cam = (name: string) => ({ name, service: 'mjpegstreamer', stream_url: `/${name}`, rotation: 0 }) as unknown as Webcam

describe('motionCamera', () => {
  const cams = [cam('front'), cam('side')]
  it("shows Home's first chosen camera", () => expect(motionCamera(cams, '["side","front"]')?.name).toBe('side'))
  it('skips a chosen camera that is gone', () => expect(motionCamera(cams, '["old","front"]')?.name).toBe('front'))
  it('falls back to the first camera', () => {
    expect(motionCamera(cams, null)?.name).toBe('front')
    expect(motionCamera(cams, 'not json')?.name).toBe('front')
  })
  it('shows none without a camera', () => expect(motionCamera([], '["front"]')).toBeNull())
})

describe('WebcamStore', () => {
  const setup = (connected = true) => {
    const calls: ((cams: Webcam[]) => void)[] = []
    const saved: Webcam[][] = []
    const env = {
      list: () => new Promise<Webcam[]>((resolve) => calls.push(resolve)),
      save: (list: Webcam[]) => void saved.push(list),
      connected: () => connected,
    }
    return { store: new WebcamStore(env, [cam('saved')]), calls, saved }
  }
  const settle = () => new Promise((r) => setTimeout(r, 0))

  it('starts from the saved list and reads once however many tabs show a camera', async () => {
    const { store, calls, saved } = setup()
    expect(store.get()[0].name).toBe('saved')
    const offA = store.subscribe(() => {})
    const offB = store.subscribe(() => {})
    expect(calls).toHaveLength(1)
    calls[0]([cam('front'), { ...cam('off'), enabled: false }])
    await settle()
    expect(store.get().map((c) => c.name)).toEqual(['front'])
    expect(saved).toHaveLength(1)
    // Switching tabs remounts the camera: no new read.
    offA()
    offB()
    const offC = store.subscribe(() => {})
    expect(calls).toHaveLength(1)
    offC()
  })

  it('reads again after a change, at once while shown, else when next shown', async () => {
    const { store, calls } = setup()
    const off = store.subscribe(() => {})
    calls[0]([cam('front')])
    await settle()
    store.changed()
    expect(calls).toHaveLength(2)
    calls[1]([cam('side')])
    await settle()
    off()
    store.changed()
    expect(calls).toHaveLength(2)
    store.subscribe(() => {})
    expect(calls).toHaveLength(3)
  })

  it('reads a change that comes in during a read once that read ends', async () => {
    const { store, calls } = setup()
    store.subscribe(() => {})
    store.changed()
    expect(calls).toHaveLength(1)
    calls[0]([cam('front')])
    await settle()
    expect(calls).toHaveLength(2)
  })

  it('waits for the connection', () => {
    const { store, calls } = setup(false)
    store.subscribe(() => {})
    expect(calls).toHaveLength(0)
  })
})
