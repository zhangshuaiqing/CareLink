import * as THREE from 'three'
import { useLayerStore } from '../store/layers'

const ROOM_CONFIGS = [
  { label: '正房', zone: 'north', color: '#4a7c59', y: 2 },
  { label: '东厢房', zone: 'east', color: '#7a8c5c', y: 1.8 },
  { label: '西厢房', zone: 'west', color: '#7a8c5c', y: 1.8 },
  { label: '倒座', zone: 'south', color: '#8c7a5c', y: 1.8 },
  { label: '院子', zone: 'courtyard', color: '#c4b89a', y: 0.1 },
]

export function StructureOverlay() {
  const visible = useLayerStore((s) => s.visibleLayers.structure)
  const scale = useLayerStore((s) => s.scale)

  if (!visible) return null

  // 根据 STL 模型大致尺寸 (492x512 单位 / 比例 ~10m) 推算房间区域
  // 这些是占位区域，你拿到精确尺寸后可以调整
  const modelW = 492 * scale
  const modelD = 512 * scale
  const halfW = modelW / 2
  const halfD = modelD / 2
  
  // 简化的区域划分（基于传统四合院布局）
  const areas: { zone: string; pos: [number, number, number]; size: [number, number] }[] = [
    { zone: 'north', pos: [0, 0, -halfD * 0.55], size: [modelW * 0.7, modelD * 0.25] },
    { zone: 'courtyard', pos: [0, 0, 0], size: [modelW * 0.5, modelD * 0.35] },
    { zone: 'south', pos: [0, 0, halfD * 0.55], size: [modelW * 0.7, modelD * 0.2] },
    { zone: 'east', pos: [halfW * 0.55, 0, 0], size: [modelD * 0.15, modelD * 0.5] },
    { zone: 'west', pos: [-halfW * 0.55, 0, 0], size: [modelD * 0.15, modelD * 0.5] },
  ]

  const configMap = Object.fromEntries(ROOM_CONFIGS.map((c) => [c.zone, c]))

  return (
    <group>
      {areas.map((area) => {
        const cfg = configMap[area.zone]
        // 标注文本用 Sprite
        const canvas = document.createElement('canvas')
        canvas.width = 512
        canvas.height = 128
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = 'rgba(0,0,0,0.6)'
        ctx.roundRect(0, 0, 512, 128, 16)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 48px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(cfg.label, 256, 64)

        const texture = new THREE.CanvasTexture(canvas)
        const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true })
        const sprite = new THREE.Sprite(spriteMat)
        sprite.scale.set(3, 0.75, 1)
        sprite.position.set(area.pos[0], 3.5, area.pos[2])

        return <primitive key={cfg.zone} object={sprite} />
      })}
    </group>
  )
}
