import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export function GroundGrid() {
  const gridRef = useRef<THREE.GridHelper>(null)

  return (
    <group>
      {/* 地面网格 */}
      <gridHelper
        ref={gridRef}
        args={[20, 20, '#888888', '#444444']}
        position={[0, -0.01, 0]}
      />
      {/* 半透明地面 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshBasicMaterial
          color="#2a2a2a"
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
