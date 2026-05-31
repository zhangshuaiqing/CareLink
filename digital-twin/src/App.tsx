import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Sky } from '@react-three/drei'
import { CourtyardModel } from './components/CourtyardModel'
import { StructureOverlay } from './components/StructureOverlay'
import { DeviceMarkers } from './components/DeviceMarkers'
import { Controls } from './components/Controls'
import { GroundGrid } from './components/GroundGrid'
import { DebugPanel } from './components/DebugPanel'

function Scene() {
  return (
    <>
      {/* 环境光照 */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[10, 15, 5]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <hemisphereLight
        args={['#87ceeb', '#8b7355', 0.3]}
      />

      <Suspense fallback={null}>
        <CourtyardModel />
      </Suspense>

      <StructureOverlay />
      <DeviceMarkers />
      <GroundGrid />
      <Controls />

      {/* 背景色 */}
      <color attach="background" args={['#1a1a2e']} />
    </>
  )
}

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <DebugPanel />
      <Canvas
        camera={{
          position: [8, 6, 8],
          fov: 50,
          near: 0.1,
          far: 100,
        }}
      >
        <Scene />
      </Canvas>
    </div>
  )
}
