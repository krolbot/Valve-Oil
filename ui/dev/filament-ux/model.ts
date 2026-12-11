// The proposed picker's model: material families with their types under them, brands Generic first then A to Z, and
// a trimmed, named palette.
import { DB } from './db'

export type Fil = { id: string; name: string; type: string; vendor: string }
export const FILAMENTS: Fil[] = DB.map(([id, name, type, vendor]) => ({ id, name, type, vendor }))
export const byId = (id: string) => FILAMENTS.find((f) => f.id === id)!

// Families in the order people reach for them; any family QIDI adds later goes after these, A to Z.
const FAMILY_ORDER = ['PLA', 'PETG', 'ABS', 'ASA', 'TPU', 'PA', 'PC', 'PET', 'PPS', 'PPA', 'PEBA', 'PVA']

/** PLA-CF → PLA, PAHT-CF / PA6-GF / UltraPA → PA, PC-ABS-FR → PC; support filaments go with what they support. */
export function familyOf(type: string) {
  const base = type.split('-')[0]
  return /^(PA\d*|PAHT|UltraPA)$/i.test(base) ? 'PA' : base
}

/** The type's name in its family: PLA-AERO → PLA Aero, PLA-S → Support. */
export function typeLabel(type: string) {
  if (/-S$/.test(type)) return type.startsWith('PA') && type !== 'PA-S' ? `${type.slice(0, -2)} Support` : 'Support'
  return type.replace(/-AERO$/, ' Aero')
}

export function families() {
  const all = [...new Set(FILAMENTS.map((f) => familyOf(f.type)))]
  const known = FAMILY_ORDER.filter((f) => all.includes(f))
  return [...known, ...all.filter((f) => !known.includes(f)).sort()]
}

/** A family's types: the plain one first, then by how many filaments, support last. */
export function types(family: string) {
  const count = new Map<string, number>()
  for (const f of FILAMENTS) if (familyOf(f.type) === family) count.set(f.type, (count.get(f.type) ?? 0) + 1)
  const rank = (t: string) => (t === family ? 0 : /-S$/.test(t) ? 2 : 1)
  return [...count.keys()].sort((a, b) => rank(a) - rank(b) || count.get(b)! - count.get(a)! || a.localeCompare(b))
}

/** Brands making a type: Generic first, then A to Z. */
export function brands(type: string) {
  const all = [...new Set(FILAMENTS.filter((f) => f.type === type).map((f) => f.vendor))]
  const rest = all.filter((v) => v !== 'Generic').sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
  return all.includes('Generic') ? ['Generic', ...rest] : rest
}

export const productsOf = (type: string, vendor: string) => FILAMENTS.filter((f) => f.type === type && f.vendor === vendor)

/** The filament's name without its brand. */
export const shortName = (f: Fil) => (f.name.startsWith(`${f.vendor} `) ? f.name.slice(f.vendor.length + 1) : f.name)

/** Picking a family or type keeps the brand when it makes one, else Generic, else QIDI, else the first. */
export function pickType(type: string, vendor: string | null) {
  const same = FILAMENTS.filter((f) => f.type === type)
  return same.find((f) => f.vendor === vendor) ?? same.find((f) => f.vendor === 'Generic') ?? same.find((f) => f.vendor === 'QIDI') ?? same[0]
}

// ---- colors ------------------------------------------------------------------------------------------------------

export type Swatch = { hex: string; name: string }

/** Today's 43, in order. */
export const OLD = [
  '#8B1E2B', '#E5484D', '#FF6F61', '#FF7A1A', '#B87333', '#8B5A3C', '#D4A82A', '#F5C542', '#C7D93A', '#556B2F', '#39FF14',
  '#30A46C', '#1E7F5C', '#2EC4B6', '#0E4D64', '#4CC9F0', '#2F6BFF', '#2E3A8C', '#7B5CE5', '#B24BD6', '#E5007E', '#E46FA8',
  '#F2A1A1', '#FFD6A5', '#FFF3B0', '#CDEAC0', '#A0E7D0', '#BDE0FE', '#A2B9FF', '#C9B6FF', '#E7C6FF', '#FFC8DD',
  '#F4E9D0', '#E8D9B5', '#C9A27A', '#4A2F1F',
  '#FFFFFF', '#F2EFE8', '#C8CCD2', '#8A8F98', '#5A6068', '#33373D', '#000000',
]

/** Removed, and why: the user's five screenshots, then the next-closest pairs by CIEDE2000. */
export const REMOVED: { hex: string; near: string; why: string }[] = [
  { hex: '#FFD6A5', near: '#FFF3B0', why: 'Peach beside pastel yellow (your screenshot)' },
  { hex: '#1E7F5C', near: '#30A46C', why: 'Dark green beside green (your screenshot)' },
  { hex: '#F4E9D0', near: '#E8D9B5', why: 'Ivory beside beige (your screenshot; ΔE 4.9)' },
  { hex: '#F2EFE8', near: '#FFFFFF', why: 'Off-white beside white (your screenshot; ΔE 4.7, the closest pair)' },
  { hex: '#5A6068', near: '#8A8F98', why: 'Slate between gray and charcoal (your screenshot)' },
  { hex: '#E7C6FF', near: '#C9B6FF', why: 'Lilac between lavender and pink (your screenshot)' },
  { hex: '#A2B9FF', near: '#BDE0FE', why: 'Periwinkle between baby blue and lavender (ΔE 10.6 / 11.0)' },
]

/** 36: four full rows of nine on the screen, two rows of eighteen in VO UI. */
export const PALETTE: Swatch[] = [
  // strong, red round to pink
  { hex: '#8B1E2B', name: 'Burgundy' }, { hex: '#E5484D', name: 'Red' }, { hex: '#FF6F61', name: 'Coral' }, { hex: '#FF7A1A', name: 'Orange' },
  { hex: '#B87333', name: 'Copper' }, { hex: '#8B5A3C', name: 'Brown' }, { hex: '#D4A82A', name: 'Gold' }, { hex: '#F5C542', name: 'Yellow' },
  { hex: '#C7D93A', name: 'Lime' }, { hex: '#556B2F', name: 'Olive' }, { hex: '#39FF14', name: 'Neon green' }, { hex: '#30A46C', name: 'Green' },
  { hex: '#2EC4B6', name: 'Teal' }, { hex: '#0E4D64', name: 'Petrol' }, { hex: '#4CC9F0', name: 'Sky blue' }, { hex: '#2F6BFF', name: 'Blue' },
  { hex: '#2E3A8C', name: 'Navy' }, { hex: '#7B5CE5', name: 'Violet' }, { hex: '#B24BD6', name: 'Purple' }, { hex: '#E5007E', name: 'Magenta' },
  { hex: '#E46FA8', name: 'Pink' },
  // pastels in the same order
  { hex: '#F2A1A1', name: 'Rose' }, { hex: '#FFF3B0', name: 'Pastel yellow' }, { hex: '#CDEAC0', name: 'Pastel green' }, { hex: '#A0E7D0', name: 'Mint' },
  { hex: '#BDE0FE', name: 'Baby blue' }, { hex: '#C9B6FF', name: 'Lavender' }, { hex: '#FFC8DD', name: 'Pastel pink' },
  // earth tones, then white to black
  { hex: '#E8D9B5', name: 'Beige' }, { hex: '#C9A27A', name: 'Tan' }, { hex: '#4A2F1F', name: 'Dark brown' },
  { hex: '#FFFFFF', name: 'White' }, { hex: '#C8CCD2', name: 'Light gray' }, { hex: '#8A8F98', name: 'Gray' }, { hex: '#33373D', name: 'Charcoal' },
  { hex: '#000000', name: 'Black' },
]

export const colorName = (hex: string | null) => (hex ? (PALETTE.find((c) => c.hex === hex.toUpperCase())?.name ?? `Custom ${hex.toUpperCase()}`) : 'No color')

// ---- the Box in the mockups ---------------------------------------------------------------------------------------

export type Slot = { index: number; label: string; filament: string | null; color: string | null }

/** Four Boxes and the external spool: 1A holds the spool you want to run into 1B; 15 other slots are loaded. */
const L = (index: number, filament: string | null, color: string | null): Slot => ({ index, label: index === 16 ? 'Ext' : `${Math.floor(index / 4) + 1}${'ABCD'[index % 4]}`, filament, color })
export const SLOTS: Slot[] = [
  L(0, 'QFA01', '#33373D'), L(1, 'QFA90', '#E5484D'), L(2, 'QFG00', '#2F6BFF'), L(3, null, null),
  L(4, 'QFA00', '#FFFFFF'), L(5, 'QFA00', '#000000'), L(6, 'QFZ23', '#E46FA8'), L(7, 'QFZ27', '#B87333'),
  L(8, 'QFB01', '#8A8F98'), L(9, 'QFB01', '#000000'), L(10, 'QFA50', '#33373D'), L(11, 'QFG50', '#000000'),
  L(12, 'QFY19', '#30A46C'), L(13, 'QFY19', '#F5C542'), L(14, 'QFW27', '#4CC9F0'), L(15, 'QFU01', '#FF7A1A'),
  L(16, 'QFZ27', '#D9B44A'),
]
export const EDITING = 1
