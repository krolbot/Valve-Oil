// Motion's tools with their last values: a column beside the scope on wide screens, a row of chips above it on narrower ones.
import { useEffect, useState, type ReactNode } from 'react'
import { Activity, AudioWaveform, Axis3d, Infinity as BeltIcon, Vibrate } from 'lucide-react'
import { usePrinter } from '../../../state/printer'
import type { ShakeTuneResult } from '../shaketune'
import { MOTION_TOOLS, type MotionTool } from './motion-tools'
import { needsResult, summary } from './rail-summary'
import { readResult, useResults } from './results'
import { t, type MessageKey } from '../../../i18n'

export const TOOL_ICONS: Record<MotionTool, ReactNode> = {
  live: <Activity size={15} />,
  input_shaper: <AudioWaveform size={15} />,
  belts: <BeltIcon size={15} />,
  vibrations: <Vibrate size={15} />,
  axes_map: <Axis3d size={15} />,
}

export const toolName = (tool: MotionTool) => (tool === 'live' ? t('motion.tool.live') : t(`tune.shaketune.tool.${tool}` as MessageKey))

export function ToolRail({ tool, onSelect, live, running }: { tool: MotionTool; onSelect: (t: MotionTool) => void; live: string; running: { tool: MotionTool; text: string } | null }) {
  return (
    <nav className="motion-rail" aria-label={t('motion.tools')}>
      <div className="section-label motion-rail-label">{t('motion.title')}</div>
      {MOTION_TOOLS.map((id) => (
        <button key={id} type="button" className={`motion-tool ${tool === id ? 'on' : ''}`} aria-pressed={tool === id} onClick={() => onSelect(id)}>
          <span className="nm">
            {TOOL_ICONS[id]}
            {toolName(id)}
          </span>
          {running?.tool === id ? <span className="vl run">{running.text}</span> : id === 'live' ? <span className="vl">{live}</span> : <ToolValue tool={id} />}
        </button>
      ))}
    </nav>
  )
}

/** The newest result of a tool, read once; none is read while `wanted` is false. */
function useNewest(tool: Exclude<MotionTool, 'live'>, wanted: boolean) {
  const { entries } = useResults(tool)
  const path = wanted ? (entries[0]?.path ?? null) : null
  const [result, setResult] = useState<{ path: string; r: ShakeTuneResult } | null>(null)
  useEffect(() => {
    if (!path) return
    let live = true
    readResult(path).then(
      (r) => live && setResult({ path, r }),
      () => {},
    )
    return () => {
      live = false
    }
  }, [path])
  return path && result?.path === path ? result.r : null
}

function ToolValue({ tool }: { tool: Exclude<MotionTool, 'live'> }) {
  const cfg = usePrinter((s) => s.settings.input_shaper) as Record<string, unknown> | undefined
  // A saved shaper is what the input shaper's summary shows, so its result file isn't downloaded for it.
  const r = useNewest(tool, needsResult(tool, cfg))
  const text = summary(tool, r, cfg)
  return <span className="vl">{text ?? '—'}</span>
}
