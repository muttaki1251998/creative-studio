import { create } from 'zustand'

export type PlacedItem = {
  id: string
  catalogId: string
  name: string
  price: number
  modelUrl: string | null
  position: [number, number, number]
  rotation: number // Y-axis only, in radians
  color: string
  dimensions: [number, number, number] // width, height, depth in metres
}

type RoomStore = {
  wallColor: string
  floorColor: string
  placedItems: PlacedItem[]
  selectedItemId: string | null

  setWallColor: (color: string) => void
  setFloorColor: (color: string) => void
  addItem: (item: Omit<PlacedItem, 'id' | 'position' | 'rotation'>) => void
  removeItem: (id: string) => void
  updateItemPosition: (id: string, position: [number, number, number]) => void
  rotateItem: (id: string, delta: number) => void
  setSelectedItemId: (id: string | null) => void
}

export const useRoomStore = create<RoomStore>((set) => ({
  wallColor: '#E8DDD0',
  floorColor: '#C4A882',
  placedItems: [],
  selectedItemId: null,

  setWallColor: (color) => set({ wallColor: color }),
  setFloorColor: (color) => set({ floorColor: color }),

  addItem: (item) =>
    set((state) => ({
      placedItems: [
        ...state.placedItems,
        { ...item, id: crypto.randomUUID(), position: [0, 0, 0], rotation: 0 },
      ],
    })),

  removeItem: (id) =>
    set((state) => ({
      placedItems: state.placedItems.filter((i) => i.id !== id),
      selectedItemId: state.selectedItemId === id ? null : state.selectedItemId,
    })),

  updateItemPosition: (id, position) =>
    set((state) => ({
      placedItems: state.placedItems.map((i) => (i.id === id ? { ...i, position } : i)),
    })),

  rotateItem: (id, delta) =>
    set((state) => ({
      placedItems: state.placedItems.map((i) =>
        i.id === id ? { ...i, rotation: i.rotation + delta } : i
      ),
    })),

  setSelectedItemId: (id) => set({ selectedItemId: id }),
}))
