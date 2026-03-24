'use client'

import dynamic from 'next/dynamic'
import { useEffect } from 'react'
import { Sidebar } from '@/components/ui/Sidebar'
import { useRoomStore } from '@/store/roomStore'

// Three.js requires browser APIs — disable SSR for the Scene
const Scene = dynamic(() => import('@/components/room/ShowroomScene').then((m) => m.ShowroomScene), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center bg-zinc-950">
      <p className="text-zinc-500 text-sm">Loading room…</p>
    </div>
  ),
})

export default function StudioPage() {
  const { selectedItemId, removeItem } = useRoomStore()

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedItemId) {
        // Don't fire when user is typing in an input
        if (document.activeElement?.tagName === 'INPUT') return
        removeItem(selectedItemId)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedItemId, removeItem])

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar />

      <main className="flex-1 relative overflow-hidden">
        <Scene />

        {/* Camera hint */}
        <div className="hidden absolute top-4 right-4 text-zinc-600 text-xs text-right pointer-events-none select-none">
          <p>Left-drag — orbit</p>
          <p>Scroll — zoom</p>
        </div>

        {/* Delete hint when item is selected */}
        {selectedItemId && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 pointer-events-none">
            <span className="px-3 py-1.5 bg-black/60 backdrop-blur-sm border border-white/10 rounded-full text-white/50 text-xs">
              Delete to remove selected item
            </span>
          </div>
        )}
      </main>
    </div>
  )
}
