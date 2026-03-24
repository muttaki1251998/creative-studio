'use client'

import { useState } from 'react'
import { catalog, categories, CatalogItem } from '@/lib/catalog'
import { useRoomStore } from '@/store/roomStore'
import { ColorPicker } from './ColorPicker'

export function Sidebar() {
  const [activeCategory, setActiveCategory] = useState('All')
  const { addItem, selectedItemId, removeItem, rotateItem, placedItems } = useRoomStore()

  const selectedItem = placedItems.find((i) => i.id === selectedItemId)

  const filtered =
    activeCategory === 'All' ? catalog : catalog.filter((i) => i.category === activeCategory)

  const handleAdd = (item: CatalogItem) => {
    addItem({
      catalogId: item.id,
      name: item.name,
      price: item.price,
      modelUrl: item.modelUrl,
      color: item.color,
      dimensions: item.dimensions,
    })
  }

  return (
    <aside className="w-72 h-full flex flex-col bg-zinc-900 border-r border-zinc-800 shrink-0">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="px-5 py-4 border-b border-zinc-800">
        <h1 className="text-white font-semibold text-base tracking-tight">Room Studio</h1>
        <p className="text-zinc-500 text-xs mt-0.5">Click items to add · drag to position</p>
      </div>

      {/* ── Category pills ───────────────────────────────────────────── */}
      <div className="px-4 pt-3 pb-2 flex gap-1.5 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`text-xs px-3 py-1 rounded-full transition-colors ${
              activeCategory === cat
                ? 'bg-white text-zinc-900 font-medium'
                : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ── Product list ─────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-3 py-1 space-y-1">
        {filtered.map((item) => (
          <button
            key={item.id}
            onClick={() => handleAdd(item)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-zinc-800 transition-colors group text-left"
          >
            {/* Colour swatch */}
            <div
              className="w-10 h-10 rounded-lg shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium leading-tight truncate">{item.name}</p>
              <p className="text-zinc-500 text-xs mt-0.5">{item.category}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-zinc-300 text-sm font-medium">
                ${item.price.toLocaleString()}
              </p>
              <p className="text-zinc-600 text-xs group-hover:text-zinc-400 transition-colors">
                + add
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* ── Selected item controls ───────────────────────────────────── */}
      {selectedItem && (
        <div className="border-t border-zinc-800 px-4 py-3">
          <p className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-2">
            Selected
          </p>
          <p className="text-white text-sm font-medium truncate mb-3">{selectedItem.name}</p>
          <div className="flex gap-2">
            <button
              onClick={() => rotateItem(selectedItem.id, -Math.PI / 8)}
              className="flex-1 py-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors"
              title="Rotate left"
            >
              ↺ Left
            </button>
            <button
              onClick={() => rotateItem(selectedItem.id, Math.PI / 8)}
              className="flex-1 py-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors"
              title="Rotate right"
            >
              Right ↻
            </button>
            <button
              onClick={() => removeItem(selectedItem.id)}
              className="flex-1 py-1.5 text-xs bg-red-950 hover:bg-red-900 text-red-400 rounded-lg transition-colors"
              title="Remove"
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {/* ── Color pickers ────────────────────────────────────────────── */}
      <div className="border-t border-zinc-800 px-4 py-4">
        <ColorPicker />
      </div>
    </aside>
  )
}
