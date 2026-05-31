import { useMemo } from 'react'
import { useLayerStore, type DeviceMarker } from '../store/layers'
import * as THREE from 'three'

const DEVICE_COLORS: Record<DeviceMarker['type'], string> = {
  sensor: '#00cc66',
  camera: '#ff4444',
  switch: '#4488ff',
  router: '#ff8800',
  charger: '#ffcc00',
  speaker: '#aa66ff',
}

const DEVICE_LABELS: Record<DeviceMarker['type'], string> = {
  sensor: '传感器',
  camera: '摄像头',
  switch: '开关',
  router: '路由',
  charger: '充电座',
  speaker: '音箱',
}

export function DeviceMarkers() {
  const markers = useLayerStore((s) => s.markers)
  const visible = useLayerStore((s) => s.visibleLayers.devices)

  if (!visible || markers.length === 0) return null

  return (
    <group>
      {markers.map((m) => (
        <DeviceMarkerItem key={m.id} marker={m} />
      ))}
    </group>
  )
}

function DeviceMarkerItem({ marker }: { marker: DeviceMarker }) {
  const color = DEVICE_COLORS[marker.type]
  const label = marker.label || DEVICE_LABELS[marker.type]

  const sprite = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 80
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(4, 4, 248, 72, 8)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 28px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, 128, 40)
    const texture = new THREE.CanvasTexture(canvas)
    const mat = new THREE.SpriteMaterial({ map: texture, transparent: true })
    const s = new THREE.Sprite(mat)
    s.scale.set(1.5, 0.5, 1)
    s.position.set(marker.position[0], marker.position[1] + 2.5, marker.position[2])
    return s
  }, [marker, color, label])

  return (
    <group>
      <primitive object={sprite} />
      {/* 地面标记点 */}
      <mesh position={marker.position}>
        <cylinderGeometry args={[0.1, 0.15, 0.05, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  )
}
