import { create } from 'zustand'

export type LayerId = 'model' | 'structure' | 'windows' | 'devices' | 'pipes' | 'furniture'

export interface DeviceMarker {
  id: string
  position: [number, number, number]
  type: 'sensor' | 'camera' | 'switch' | 'router' | 'charger' | 'speaker'
  label: string
  room?: string
}

export interface Annotation {
  id: string
  position: [number, number, number]
  text: string
  color: string
}

interface LayerStore {
  visibleLayers: Record<LayerId, boolean>
  scale: number
  markers: DeviceMarker[]
  annotations: Annotation[]
  sunAngle: number
  isWalkMode: boolean
  
  toggleLayer: (layer: LayerId) => void
  setScale: (s: number) => void
  addMarker: (m: DeviceMarker) => void
  removeMarker: (id: string) => void
  addAnnotation: (a: Annotation) => void
  removeAnnotation: (id: string) => void
  setSunAngle: (a: number) => void
  setWalkMode: (b: boolean) => void
}

export const useLayerStore = create<LayerStore>((set) => ({
  visibleLayers: {
    model: true,
    structure: true,
    windows: true,
    devices: true,
    pipes: false,
    furniture: false,
  },
  scale: 0.0203,
  markers: [],
  annotations: [],
  sunAngle: 45,
  isWalkMode: false,

  toggleLayer: (layer) =>
    set((s) => ({
      visibleLayers: { ...s.visibleLayers, [layer]: !s.visibleLayers[layer] },
    })),
  setScale: (scale) => set({ scale }),
  addMarker: (m) => set((s) => ({ markers: [...s.markers, m] })),
  removeMarker: (id) =>
    set((s) => ({ markers: s.markers.filter((m) => m.id !== id) })),
  addAnnotation: (a) => set((s) => ({ annotations: [...s.annotations, a] })),
  removeAnnotation: (id) =>
    set((s) => ({ annotations: s.annotations.filter((a) => a.id !== id) })),
  setSunAngle: (sunAngle) => set({ sunAngle }),
  setWalkMode: (isWalkMode) => set({ isWalkMode }),
}))
