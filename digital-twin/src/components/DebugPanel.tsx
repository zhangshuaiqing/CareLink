import { useLayerStore as useStore, type DeviceMarker } from '../store/layers'
import { useControls } from 'leva'

let markerCounter = 0

export function DebugPanel() {
  const store = useStore()
  const visibleLayers = store.visibleLayers
  const toggleLayer = store.toggleLayer
  const isWalkMode = store.isWalkMode
  const setWalkMode = store.setWalkMode

  useControls({
    '模型显示': {
      value: visibleLayers.model,
      onChange: (v: boolean) => toggleLayer('model'),
    },
    '区域标注': {
      value: visibleLayers.structure,
      onChange: (v: boolean) => toggleLayer('structure'),
    },
    '设备标记': {
      value: visibleLayers.devices,
      onChange: (v: boolean) => toggleLayer('devices'),
    },
    '漫游模式': {
      value: isWalkMode,
      onChange: (v: boolean) => setWalkMode(v),
    },
    '正房开间': {
      value: 3,
      min: 3,
      max: 5,
      step: 1,
    },
    '厢房开间': {
      value: 2,
      min: 1,
      max: 4,
      step: 1,
    },
  })

  return null // Leva 自己渲染面板
}

// 工具函数：添加一个设备标记（方便从控制台调用）
export function addSampleMarkers() {
  const store = useStore.getState()
  const samples: DeviceMarker[] = [
    { id: 'm1', position: [1, 0, -2], type: 'sensor', label: '人体传感器' },
    { id: 'm2', position: [-1.5, 0, 1.5], type: 'camera', label: '摄像头' },
    { id: 'm3', position: [0, 0, 2.5], type: 'speaker', label: '小爱音箱' },
    { id: 'm4', position: [-2, 0, -1], type: 'switch', label: '智能开关' },
  ]
  samples.forEach((m) => store.addMarker(m))
}

// 导出到 window 方便调试
if (typeof window !== 'undefined') {
  ;(window as any).__addMarkers = addSampleMarkers
  ;(window as any).__store = useStore
}
