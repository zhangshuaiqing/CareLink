import { useEffect, useRef } from 'react'
import { useLoader, useThree } from '@react-three/fiber'
import { STLLoader } from 'three-stdlib'
import * as THREE from 'three'
import { useLayerStore } from '../store/layers'

export function CourtyardModel() {
  const meshRef = useRef<THREE.Mesh>(null)
  const scale = useLayerStore((s) => s.scale)
  const visible = useLayerStore((s) => s.visibleLayers.model)

  const geometry = useLoader(STLLoader, '/和爸爸一起想的.stl')

  useEffect(() => {
    if (meshRef.current) {
      // 居中模型
      const box = new THREE.Box3().setFromObject(meshRef.current)
      const center = box.getCenter(new THREE.Vector3())
      meshRef.current.position.set(-center.x * scale, -center.y * scale, -center.z * scale)
    }
  }, [geometry, scale])

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      scale={scale}
      visible={visible}
    >
      <meshStandardMaterial
        color="#e8dcc8"
        roughness={0.7}
        metalness={0.1}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
