'use client'

import { useRoomStore } from '@/store/roomStore'

const WALL_SWATCHES = [
  { label: 'Warm White', value: '#F5F0EB' },
  { label: 'Sand', value: '#E8DDD0' },
  { label: 'Terracotta', value: '#C4705A' },
  { label: 'Blush', value: '#DBA89B' },
  { label: 'Sage', value: '#8FAF8A' },
  { label: 'Dusty Blue', value: '#7A9BB5' },
  { label: 'Forest', value: '#3D5A47' },
  { label: 'Charcoal', value: '#4A4A4A' },
  { label: 'Off-Black', value: '#1C1C1C' },
]

const FLOOR_SWATCHES = [
  { label: 'Light Oak', value: '#C4A882' },
  { label: 'White Oak', value: '#DDD0BC' },
  { label: 'Honey', value: '#B8874E' },
  { label: 'Dark Oak', value: '#8B6914' },
  { label: 'Walnut', value: '#5C3D2E' },
  { label: 'Concrete', value: '#B0ADA8' },
  { label: 'Black', value: '#2A2A2A' },
]

type SwatchRowProps = {
  label: string
  swatches: { label: string; value: string }[]
  value: string
  onChange: (v: string) => void
}

function SwatchRow({ label, swatches, value, onChange }: SwatchRowProps) {
  return (
    <div>
      <p className="text-zinc-400 text-xs font-medium mb-2 uppercase tracking-wider">{label}</p>
      <div className="flex flex-wrap gap-2">
        {swatches.map((s) => (
          <button
            key={s.value}
            title={s.label}
            onClick={() => onChange(s.value)}
            className={`w-6 h-6 rounded-full transition-all duration-150 hover:scale-110 focus:outline-none ${
              value === s.value
                ? 'ring-2 ring-white ring-offset-2 ring-offset-zinc-900 scale-110'
                : ''
            }`}
            style={{ backgroundColor: s.value }}
            aria-label={s.label}
          />
        ))}
      </div>
    </div>
  )
}

export function ColorPicker() {
  const wallColor = useRoomStore((s) => s.wallColor)
  const floorColor = useRoomStore((s) => s.floorColor)
  const setWallColor = useRoomStore((s) => s.setWallColor)
  const setFloorColor = useRoomStore((s) => s.setFloorColor)

  return (
    <div className="space-y-4">
      <SwatchRow
        label="Wall"
        swatches={WALL_SWATCHES}
        value={wallColor}
        onChange={setWallColor}
      />
      <SwatchRow
        label="Floor"
        swatches={FLOOR_SWATCHES}
        value={floorColor}
        onChange={setFloorColor}
      />
    </div>
  )
}
