// Mockups for the Box slot filament picker: VO UI's dialog and the VO screen's page, each in two layouts, working on
// QIDI's real filament database. Development only.
//
//   npm run dev, then http://localhost:5173/dev/filament-ux/
import { createRoot } from 'react-dom/client'
import { useState, type ReactNode } from 'react'
import { ArrowLeft, Box, Check, ChevronRight, Copy, Folder, House, Move, Nfc, Plus, SlidersHorizontal, X } from 'lucide-react'
import './mockups.css'
import { Spool } from '../../src/components/Spool'
import { WriteTagIcon } from '../../src/components/WriteTagIcon'
import { brands, byId, colorName, EDITING, families, familyOf, OLD, PALETTE, pickType, productsOf, REMOVED, shortName, SLOTS, typeLabel, types, type Fil, type Slot } from './model'

// ---- the picker's state, shared by every layout -----------------------------------------------------------------------

/** The filament's name under its brand and type: QIDI PLA Matte Basic → Matte Basic, Bambu PLA → PLA. */
const productLabel = (f: Fil) => {
  const s = shortName(f)
  return s.startsWith(`${f.type} `) ? s.slice(f.type.length + 1) : s
}

function usePick(from?: string) {
  const start = SLOTS.find((s) => s.index === EDITING)!
  const [id, setId] = useState(from ?? start.filament!)
  const [color, setColor] = useState<string | null>(start.color)
  const f = byId(id)
  const family = familyOf(f.type)
  return {
    f,
    color,
    family,
    families: families(),
    types: types(family),
    brands: brands(f.type),
    products: productsOf(f.type, f.vendor),
    others: SLOTS.filter((s) => s.index !== EDITING && s.filament),
    copied: (s: Slot) => s.filament === id && s.color?.toUpperCase() === color?.toUpperCase(),
    pickFamily: (fam: string) => setId(pickType(types(fam)[0], f.vendor).id),
    pickType: (t: string) => setId(pickType(t, f.vendor).id),
    pickBrand: (v: string) => setId(productsOf(f.type, v)[0].id),
    pickProduct: setId,
    pickColor: setColor,
    copy: (s: Slot) => (setId(s.filament!), setColor(s.color)),
  }
}
type Pick = ReturnType<typeof usePick>

// ---- VO UI -----------------------------------------------------------------------------------------------------------

function Pills({ options, value, onPick, render }: { options: string[]; value: string; onPick: (v: string) => void; render?: (v: string) => ReactNode }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button key={o} type="button" className={`choice ${o === value ? 'on' : ''}`} onClick={() => onPick(o)}>
          {render ? render(o) : o}
        </button>
      ))}
    </div>
  )
}

const Label = ({ children }: { children: ReactNode }) => <div className="section-label">{children}</div>

/** Material families, with the picked family's types under it on an accent rule when it has more than one. */
function MaterialRows({ p }: { p: Pick }) {
  return (
    <div className="grid gap-2">
      <Label>Material</Label>
      <Pills options={p.families} value={p.family} onPick={p.pickFamily} />
      {p.types.length > 1 && (
        <div className="ml-2 border-l-2 border-accent pl-3">
          <Pills options={p.types} value={p.f.type} onPick={p.pickType} render={typeLabel} />
        </div>
      )}
    </div>
  )
}

function FilamentRows({ p }: { p: Pick }) {
  return (
    <>
      <MaterialRows p={p} />
      <div className="grid gap-2">
        <Label>Brand</Label>
        <Pills options={p.brands} value={p.f.vendor} onPick={p.pickBrand} />
      </div>
      {p.products.length > 1 && (
        <div className="grid gap-2">
          <Label>Filament</Label>
          <Pills options={p.products.map((x) => x.id)} value={p.f.id} onPick={p.pickProduct} render={(id) => productLabel(byId(id))} />
        </div>
      )}
    </>
  )
}

/** Other slots' filaments: one click copies the filament and its color. */
function SameAs({ p, big }: { p: Pick; big?: boolean }) {
  return (
    <div className="grid gap-2">
      <Label>Same as</Label>
      <div className={`flex gap-1.5 ${big ? '-mx-5 overflow-x-auto px-5 pb-1' : 'flex-wrap'}`}>
        {p.others.map((s) => {
          const f = byId(s.filament!)
          return big ? (
            <button key={s.index} type="button" onClick={() => p.copy(s)} className={`btn h-auto! flex-none justify-start! gap-2.5! py-2! pr-4! pl-2! text-left ${p.copied(s) ? 'tool-on' : ''}`}>
              <Spool slot={{ label: s.label, present: true, color: s.color, reading: false }} size={34} label />
              <span className="grid leading-tight">
                <span className="text-[13px] font-semibold">{f.name}</span>
                <span className="text-[12px] text-ink-3">{colorName(s.color)}</span>
              </span>
            </button>
          ) : (
            <button key={s.index} type="button" onClick={() => p.copy(s)} className={`choice gap-2! pl-1.5! ${p.copied(s) ? 'on' : ''}`}>
              <span className="h-5 w-5 rounded-full" style={{ background: s.color!, boxShadow: 'inset 0 0 0 1px rgb(128 128 128 / 0.45)' }} />
              <span className="text-ink-3">{s.label}</span> {f.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const ring = (on: boolean) => (on ? '0 0 0 2px var(--surface), 0 0 0 4px var(--accent)' : 'inset 0 0 0 1px rgb(128 128 128 / 0.45)')
const ink = (hex: string) => (parseInt(hex.slice(1), 16) > 0x999999 ? '#222' : '#fff')

function Dot({ hex, on, size, onPick, title, children }: { hex: string; on: boolean; size: number; onPick: () => void; title: string; children?: ReactNode }) {
  return (
    <button type="button" title={title} onClick={onPick} className="relative grid flex-none place-items-center rounded-full border-0 p-0" style={{ width: size, height: size, background: hex, boxShadow: ring(on) }}>
      {on && <Check size={size * 0.5} color={ink(hex)} />}
      {children}
    </button>
  )
}

/** In use: the other slots' colors, each with its slot under it. Then the palette and a custom color. */
function Colors({ p, size = 30, cols }: { p: Pick; size?: number; cols?: number }) {
  const picked = p.color?.toUpperCase() ?? null
  const used = [...Map.groupBy(p.others, (s) => s.color!.toUpperCase()).values()].map((g) => ({ ...g[0], label: g.map((s) => s.label).join(' ') }))
  return (
    <div className="grid gap-3">
      <div className="grid gap-2">
        <Label>In use</Label>
        <div className="flex flex-wrap gap-3">
          {used.map((s) => (
            <div key={s.index} className="grid max-w-[44px] justify-items-center gap-1 text-center">
              <Dot hex={s.color!} on={picked === s.color!.toUpperCase()} size={size} onPick={() => p.pickColor(s.color)} title={`${s.label} · ${colorName(s.color)}`} />
              <span className="text-[11px] leading-tight font-semibold text-ink-3">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-2">
        <Label>Color</Label>
        <div className={cols ? 'grid gap-2' : 'flex flex-wrap gap-2'} style={cols ? { gridTemplateColumns: `repeat(${cols}, ${size}px)` } : undefined}>
          {PALETTE.map((c) => (
            <Dot key={c.hex} hex={c.hex} on={picked === c.hex} size={size} onPick={() => p.pickColor(c.hex)} title={c.name} />
          ))}
          <button type="button" className="grid place-items-center rounded-full border border-dashed border-line-strong p-0 text-ink-2" style={{ width: size, height: size }} title="Custom color">
            <Plus size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

function DialogShell({ p, children }: { p: Pick; children: ReactNode }) {
  return (
    <div className="dialog wide" style={{ maxHeight: 'none' }}>
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0 flex-1 text-[15px] font-semibold">Box 1 · slot 1B</div>
        <button className="iconbtn"><X size={17} /></button>
      </div>
      <div className="px-5 py-4">
        <div className="mb-4 flex items-center gap-3">
          <Spool slot={{ label: '1B', present: true, color: p.color, reading: false }} size={44} label={false} />
          <div className="min-w-0">
            <div className="text-[15px] font-semibold">{p.f.name}</div>
            <div className="text-ink-3">{colorName(p.color)}</div>
          </div>
        </div>
        {children}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3">
        <button className="btn mr-auto"><Nfc size={15} /> Read tag</button>
        <button className="btn">Cancel</button>
        <button className="btn btn-primary">Save</button>
      </div>
    </div>
  )
}

/** A: one column, as today, with Same as on top and every option shown (not picked). */
export function UiRows() {
  const p = usePick()
  return (
    <DialogShell p={p}>
      <div className="grid gap-4">
        <SameAs p={p} />
        <FilamentRows p={p} />
        <Colors p={p} />
      </div>
    </DialogShell>
  )
}

/** B: Same as across the top as spools, filament on the left, colors on the right in a fixed grid. */
function UiColumns() {
  const p = usePick()
  return (
    <DialogShell p={p}>
      <div className="grid gap-4">
        <SameAs p={p} big />
        <div className="grid grid-cols-[1fr_auto] gap-6 border-t border-line pt-4">
          <div className="grid content-start gap-4">
            <FilamentRows p={p} />
          </div>
          <div className="w-[358px] border-l border-line pl-6">
            <Colors p={p} size={30} cols={9} />
          </div>
        </div>
      </div>
    </DialogShell>
  )
}

// ---- VO screen -------------------------------------------------------------------------------------------------------

const TABS = [
  { label: 'Home', icon: <House size={24} /> },
  { label: 'Files', icon: <Folder size={24} /> },
  { label: 'Box', icon: <Box size={24} />, on: true },
  { label: 'Control', icon: <Move size={24} /> },
  { label: 'Settings', icon: <SlidersHorizontal size={24} /> },
]

function Screen({ title, right, children, overlay }: { title: ReactNode; right?: ReactNode; children: ReactNode; overlay?: ReactNode }) {
  return (
    <div className="relative flex h-[480px] w-[800px] flex-none overflow-hidden rounded-md bg-page text-ink" style={{ fontSize: 15 }}>
      <nav className="flex w-[84px] flex-none flex-col items-stretch gap-1 border-r border-line bg-rail px-1.5 py-2">
        <div className="grid h-[52px] place-items-center"><img src="/favicon.svg" alt="" width={22} height={40} /></div>
        {TABS.map((t) => (
          <div key={t.label} className={`rail-item min-h-[68px]! ${t.on ? 'on' : ''}`} style={{ fontSize: 13 }}>
            {t.icon}
            <span>{t.label}</span>
          </div>
        ))}
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[56px] flex-none items-center gap-3 border-b border-line px-4">
          <div className="flex min-w-0 flex-1 items-center gap-2">{title}</div>
          {right}
          <div className="num text-[15px] font-semibold text-ink-2">14:32</div>
        </header>
        <main className="flex min-h-0 min-w-0 flex-1 flex-col p-3">{children}</main>
      </div>
      {overlay}
    </div>
  )
}

const BackBtn = ({ onClick }: { onClick?: () => void }) => (
  <button className="btn h-[38px] w-[44px] flex-none p-0!" onClick={onClick}>
    <ArrowLeft size={20} />
  </button>
)

function ScreenChip({ on, children, onClick, h = 44, size = 15, className = '' }: { on?: boolean; children: ReactNode; onClick?: () => void; h?: number; size?: number; className?: string }) {
  return (
    <button className={`btn min-w-0 flex-1 px-1! ${on ? 'tool-on' : ''} ${className}`} style={{ height: h, fontSize: size }} onClick={onClick}>
      <span className="truncate">{children}</span>
    </button>
  )
}

const ScreenLabel = ({ children }: { children: ReactNode }) => <div className="section-label mb-1.5">{children}</div>

/** Equal chips in a grid of `cols`, `rows` at most; the last cell pages when they don't fit. */
function ChipGrid({ options, value, onPick, render, cols, rows = 1, h = 44, size = 15 }: { options: string[]; value: string; onPick: (v: string) => void; render?: (v: string) => string; cols: number; rows?: number; h?: number; size?: number }) {
  const [page, setPage] = useState(0)
  const cells = cols * rows
  const per = options.length > cells ? cells - 1 : cells
  const pages = Math.max(1, Math.ceil(options.length / per))
  const at = page % pages
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {options.slice(at * per, at * per + per).map((o) => (
        <ScreenChip key={o} on={o === value} onClick={() => onPick(o)} h={h} size={size}>
          {render ? render(o) : o}
        </ScreenChip>
      ))}
      {pages > 1 && (
        <ScreenChip h={h} onClick={() => setPage(at + 1)}>
          {at + 1 < pages ? 'More' : 'Back to start'}
        </ScreenChip>
      )}
    </div>
  )
}

/** Swatches as the screen draws them: 9 across, 44 px, a check on the picked one, the slot label on In use ones. */
function ScreenSwatches({ p, list }: { p: Pick; list: { hex: string; label?: string; name: string }[] }) {
  const picked = p.color?.toUpperCase()
  return (
    <div className="grid grid-cols-9 gap-2">
      {list.map((c, i) => {
        const on = picked === c.hex.toUpperCase()
        return (
          <button key={c.hex + i} title={c.name} onClick={() => p.pickColor(c.hex)} className="relative grid h-[44px] place-items-center rounded-xl" style={{ background: c.hex, boxShadow: on ? '0 0 0 2px var(--page), 0 0 0 4px var(--accent)' : 'inset 0 0 0 1px rgb(255 255 255 / 0.12)' }}>
            {on ? <Check size={20} color={ink(c.hex)} /> : c.label && <span className="text-[13px] font-bold" style={{ color: ink(c.hex) }}>{c.label}</span>}
          </button>
        )
      })}
    </div>
  )
}

const inUse = (p: Pick) => [...Map.groupBy(p.others, (s) => s.color!.toUpperCase()).values()].map((g) => ({ hex: g[0].color!, label: g.map((s) => s.label).join(' '), name: colorName(g[0].color) }))

/** In use on the screen: one row of swatches that scrolls sideways, each color once with its slots on it. */
function InUseStrip({ p }: { p: Pick }) {
  const picked = p.color?.toUpperCase()
  return (
    <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1">
      {inUse(p).map((c) => {
        const on = picked === c.hex.toUpperCase()
        return (
          <button key={c.hex} title={c.name} onClick={() => p.pickColor(c.hex)} className="relative grid h-[44px] min-w-[70px] flex-none place-items-center rounded-xl px-2" style={{ background: c.hex, boxShadow: on ? '0 0 0 2px var(--page), 0 0 0 4px var(--accent)' : 'inset 0 0 0 1px rgb(255 255 255 / 0.12)' }}>
            <span className="flex items-center gap-1 text-[13px] font-bold whitespace-nowrap" style={{ color: ink(c.hex) }}>{on && <Check size={16} />}{c.label}</span>
          </button>
        )
      })}
    </div>
  )
}

function ScreenFooter({ p }: { p: Pick }) {
  return (
    <div className="mt-auto flex items-center gap-2 pt-2.5">
      <button className="btn h-[52px] px-4! text-[15px]!"><Nfc size={18} /> Read tag</button>
      <button className="btn h-[52px] px-4! text-[15px]!"><WriteTagIcon size={18} /> Write tag</button>
      <div className="ml-auto flex min-w-0 items-center gap-2 text-[15px] font-semibold">
        <Spool slot={{ label: '', present: true, color: p.color, reading: false }} size={34} label={false} />
        <span className="truncate">{p.f.name}</span>
      </div>
      <button className="btn btn-primary h-[52px] w-[130px] flex-none text-[16px]!">Save</button>
    </div>
  )
}

/** The Same as sheet: every other slot with filament, one tap copies it and closes. */
function SameAsSheet({ p, onClose }: { p: Pick; onClose: () => void }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[rgb(0_0_0/0.6)]" onClick={onClose}>
      <div className="card flex w-[560px] flex-col gap-2 p-4!" onClick={(e) => e.stopPropagation()}>
        <div className="mb-1 flex items-center justify-between">
          <div className="text-[18px] font-bold">Same as</div>
          <button className="btn h-[40px] w-[44px] p-0!" onClick={onClose}><X size={20} /></button>
        </div>
        {p.others.map((s) => (
          <button key={s.index} className={`btn h-[60px] justify-start! gap-3! px-3! ${p.copied(s) ? 'tool-on' : ''}`} onClick={() => (p.copy(s), onClose())}>
            <Spool slot={{ label: s.label, present: true, color: s.color, reading: false }} size={44} label />
            <span className="grid text-left leading-tight">
              <span className="text-[16px] font-semibold">{byId(s.filament!).name}</span>
              <span className="text-[13px] text-ink-3">{colorName(s.color)}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Screen A: Filament and Color as tabs in the top bar, every family on one row, Same as in the top bar. */
function ScreenTabs({ start = 'filament', from }: { start?: 'filament' | 'color'; from?: string }) {
  const p = usePick(from)
  const [tab, setTab] = useState(start)
  const [sheet, setSheet] = useState(false)
  const seg = (v: typeof tab, label: string) => (
    <button className={`h-[38px]! px-4! text-[15px]! ${tab === v ? 'bg-accent-tint! text-accent-ink! shadow-[inset_0_0_0_1.5px_var(--accent)]!' : ''}`} onClick={() => setTab(v)}>
      {label}
    </button>
  )
  return (
    <Screen
      title={
        <>
          <BackBtn />
          <div className="mr-1 text-[18px] font-bold">1B</div>
          <div className="seg">{seg('filament', 'Filament')}{seg('color', 'Color')}</div>
        </>
      }
      right={<button className="btn h-[40px] px-3! text-[15px]!" onClick={() => setSheet(true)}><Copy size={17} /> Same as</button>}
      overlay={sheet && <SameAsSheet p={p} onClose={() => setSheet(false)} />}
    >
      {tab === 'filament' ? (
        <div className="flex flex-col gap-3">
          <div>
            <ScreenLabel>Material</ScreenLabel>
            <div className="flex gap-1.5">
              {p.families.map((f) => <ScreenChip key={f} on={f === p.family} onClick={() => p.pickFamily(f)} size={14}>{f}</ScreenChip>)}
            </div>
            {p.types.length > 1 && (
              <div className="mt-2 ml-1 border-l-2 border-accent pl-2.5">
                <ChipGrid options={p.types} value={p.f.type} onPick={p.pickType} render={typeLabel} cols={6} h={36} size={14} />
              </div>
            )}
          </div>
          <div>
            <ScreenLabel>Brand</ScreenLabel>
            <ChipGrid options={p.brands} value={p.f.vendor} onPick={p.pickBrand} cols={5} rows={2} h={40} />
          </div>
          {p.products.length > 1 && (
            <div>
              <ScreenLabel>Filament</ScreenLabel>
              <ChipGrid key={p.f.vendor + p.f.type} options={p.products.map((x) => x.id)} value={p.f.id} onPick={p.pickProduct} render={(id) => productLabel(byId(id))} cols={6} h={44} />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div>
            <ScreenLabel>In use</ScreenLabel>
            <ScreenSwatches p={p} list={inUse(p)} />
          </div>
          <div>
            <ScreenLabel>Color · {colorName(p.color)}</ScreenLabel>
            <ScreenSwatches p={p} list={PALETTE} />
          </div>
        </div>
      )}
      <ScreenFooter p={p} />
    </Screen>
  )
}

type Step = 'material' | 'brand' | 'filament' | 'color' | null

/** Screen B: a summary of the four choices; each opens a full page of big choices and comes back once picked. */
function ScreenSummary({ start = null, from }: { start?: Step; from?: string }) {
  const p = usePick(from)
  const [step, setStep] = useState<Step>(start)
  const done = (fn: (v: string) => void) => (v: string) => (fn(v), setStep(null))
  const titles = { material: 'Material', brand: 'Brand', filament: 'Filament', color: 'Color' }
  if (step) {
    return (
      <Screen title={<><BackBtn onClick={() => setStep(null)} /><div className="truncate text-[18px] font-bold">1B · {titles[step]}</div></>}>
        {step === 'material' && (
          <div className="flex flex-col gap-3">
            <div>
              <ScreenLabel>Material</ScreenLabel>
              <ChipGrid options={p.families} value={p.family} onPick={p.pickFamily} cols={6} rows={2} h={48} size={16} />
            </div>
            {p.types.length > 1 && (
              <div>
                <ScreenLabel>{p.family} type</ScreenLabel>
                <ChipGrid options={p.types} value={p.f.type} onPick={done(p.pickType)} render={typeLabel} cols={4} rows={3} h={48} size={16} />
              </div>
            )}
            {p.types.length <= 1 && <button className="btn btn-primary mt-2 h-[52px] w-[200px] text-[16px]!" onClick={() => setStep(null)}>Done</button>}
          </div>
        )}
        {step === 'brand' && <div className="-mr-3 min-h-0 overflow-y-auto pr-3"><ScreenLabel>{typeLabel(p.f.type) === 'Support' ? `${p.family} support` : p.f.type} brands</ScreenLabel><ChipGrid options={p.brands} value={p.f.vendor} onPick={done(p.pickBrand)} cols={4} rows={99} h={52} size={16} /></div>}
        {step === 'filament' && <div className="-mr-3 min-h-0 overflow-y-auto pr-3"><ScreenLabel>{p.f.vendor} {p.f.type}</ScreenLabel><ChipGrid options={p.products.map((x) => x.id)} value={p.f.id} onPick={done(p.pickProduct)} render={(id) => productLabel(byId(id))} cols={4} rows={99} h={48} size={16} /></div>}
        {step === 'color' && (
          <div className="flex min-w-0 flex-col gap-3">
            <div><ScreenLabel>In use</ScreenLabel><InUseStrip p={p} /></div>
            <div><ScreenLabel>Color · {colorName(p.color)}</ScreenLabel><ScreenSwatches p={p} list={PALETTE} /></div>
          </div>
        )}
      </Screen>
    )
  }
  const row = (k: Exclude<Step, null>, value: ReactNode, show = true) =>
    show && (
      <button className="flex h-[52px] w-full items-center gap-3 border-t border-line px-4 text-left first:border-t-0" onClick={() => setStep(k)}>
        <span className="section-label w-[90px]">{titles[k]}</span>
        <span className="flex min-w-0 flex-1 items-center gap-2 text-[17px] font-semibold">{value}</span>
        <ChevronRight size={20} className="text-ink-3" />
      </button>
    )
  return (
    <Screen title={<><BackBtn /><div className="text-[18px] font-bold">Box 1 · 1B filament</div></>}>
      <ScreenLabel>Same as</ScreenLabel>
      <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1">
        {p.others.map((s) => (
          <button key={s.index} className={`btn h-[56px] w-[164px] flex-none justify-start! gap-2! px-2! ${p.copied(s) ? 'tool-on' : ''}`} onClick={() => p.copy(s)}>
            <Spool slot={{ label: s.label, present: true, color: s.color, reading: false }} size={38} label />
            <span className="grid min-w-0 text-left leading-tight">
              <span className="truncate text-[14px]">{shortName(byId(s.filament!))}</span>
              <span className="truncate text-[12px] text-ink-3">{byId(s.filament!).vendor}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="card mt-3 p-0! overflow-hidden">
        {row('material', <>{p.family}{p.f.type !== p.family && <span className="text-ink-3">· {typeLabel(p.f.type)}</span>}</>)}
        {row('brand', p.f.vendor)}
        {row('filament', productLabel(p.f), p.products.length > 1)}
        {row('color', <><span className="h-6 w-6 rounded-md" style={{ background: p.color ?? 'transparent', boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 0.2)' }} />{colorName(p.color)}</>)}
      </div>
      <ScreenFooter p={p} />
    </Screen>
  )
}

// ---- the page --------------------------------------------------------------------------------------------------------

const only = new URLSearchParams(location.search).get('s')

function Section({ id, title, note, children }: { id: string; title: string; note: ReactNode; children: ReactNode }) {
  if (only && only !== id) return null
  return (
    <section id={id} className="grid gap-3">
      <div>
        <h2 className="text-[20px] font-bold">{title}</h2>
        <p className="max-w-[900px] text-ink-2">{note}</p>
      </div>
      {children}
    </section>
  )
}

function Palettes() {
  const removed = new Set(REMOVED.map((r) => r.hex))
  return (
    <div className="card grid gap-4">
      <div>
        <Label>Today · 43</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {OLD.map((c) => (
            <span key={c} title={c} className="relative h-[30px] w-[30px] rounded-full" style={{ background: c, boxShadow: ring(false), opacity: removed.has(c) ? 0.9 : 1 }}>
              {removed.has(c) && <X size={30} className="absolute inset-0 text-bad" strokeWidth={2.5} />}
            </span>
          ))}
        </div>
      </div>
      <div>
        <Label>Proposed · 36, named</Label>
        <div className="mt-2 flex flex-wrap gap-x-2 gap-y-3">
          {PALETTE.map((c) => (
            <span key={c.hex} className="grid w-[56px] justify-items-center gap-1 text-center text-[10.5px] leading-tight text-ink-3">
              <span className="h-[30px] w-[30px] rounded-full" style={{ background: c.hex, boxShadow: ring(false) }} />
              {c.name}
            </span>
          ))}
        </div>
      </div>
      <div className="grid gap-1 text-[13px]">
        {REMOVED.map((r) => (
          <div key={r.hex} className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-full" style={{ background: r.hex, boxShadow: ring(false) }} />
            <span className="text-ink-3">→ kept</span>
            <span className="h-4 w-4 rounded-full" style={{ background: r.near, boxShadow: ring(false) }} />
            <span className="text-ink-2">{r.why}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Page() {
  return (
    <div className="mx-auto grid max-w-[1700px] gap-10 p-8 text-ink">
      <header hidden={!!only}>
        <h1 className="text-[26px] font-bold">Box slot filament picker · mockups</h1>
        <p className="text-ink-2">All of them work on QIDI's real database (202 filaments). The printer has four Boxes with 15 other slots loaded, and you're editing 1B. 1A holds QIDI PLA Matte Basic in Charcoal. Same as and In use scroll sideways, and the screen's Brand and Filament pages scroll down. In use shows each color once, with every slot holding it.</p>
      </header>
      <Section id="palette" title="Colors" note="Your five screenshots removed one from each pair, and periwinkle went too so the palette is 36, four full rows of nine on the screen with no paging. Every color gets a name, so the dialog says Charcoal instead of #33373D.">
        <Palettes />
      </Section>
      <Section id="ui" title="VO UI dialog" note="Material is now the family (PLA, PETG, ABS, ...), and the picked family's types sit under it on the accent rule (PLA, PLA-CF, PLA Aero, Support). Brand is Generic then A to Z, all shown. Filament shows every product without the brand and type repeated (Matte Basic, not QIDI PLA Matte Basic). Same as copies another slot's filament and color in one click, and In use shows the colors already loaded.">
        <div className="w-[880px]"><UiColumns /></div>
      </Section>
      <Section id="screen-a" title="VO screen A · Filament and Color tabs" note="Today the three chip rows leave one row of colors, so the 43 colors span six pages of eight. Here Color gets its own tab with In use and all 36 colors on one page. All twelve families fit one row. Same as in the top bar opens a sheet of the other slots.">
        <div className="flex flex-wrap gap-6">
          <ScreenTabs />
          <ScreenTabs from="QFZ23" />
          <ScreenTabs start="color" />
        </div>
      </Section>
      <Section id="screen-b" title="VO screen B · summary, then a full page per choice" note="The page lists the four choices with Same as above them. Tapping a choice opens a full page of big chips (every Bambu PLA fits on one page), and picking comes back to the summary.">
        <div className="flex flex-wrap gap-6">
          <ScreenSummary />
          <ScreenSummary start="material" />
          <ScreenSummary start="filament" from="QFZ23" />
          <ScreenSummary start="color" />
        </div>
      </Section>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Page />)
