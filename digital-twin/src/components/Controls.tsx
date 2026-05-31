import { useCallback, useRef, useEffect } from 'react'
import { OrbitControls, PointerLockControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useLayerStore } from '../store/layers'

export function Controls() {
  const isWalkMode = useLayerStore((s) => s.isWalkMode)
  const { camera, gl } = useThree()
  const orbitRef = useRef<any>(null)
  const pointerRef = useRef<any>(null)
  const keysRef = useRef<Set<string>>(new Set())

  // 键盘控制
  useEffect(() => {
    const onKey = (e: KeyboardEvent, pressed: boolean) => {
      if (pressed) keysRef.current.add(e.code)
      else keysRef.current.delete(e.code)
    }
    const handleDown = (e: KeyboardEvent) => onKey(e, true)
    const handleUp = (e: KeyboardEvent) => onKey(e, false)

    window.addEventListener('keydown', handleDown)
    window.addEventListener('keyup', handleUp)
    return () => {
      window.removeEventListener('keydown', handleDown)
      window.removeEventListener('keyup', handleUp)
    }
  }, [])

  // 行走模式动画循环
  useEffect(() => {
    if (!isWalkMode) return

    const speed = 5
    let animId: number

    const animate = () => {
      const keys = keysRef.current
      const dir = new THREE.Vector3(0, 0, 0)
      if (keys.has('KeyW') || keys.has('ArrowUp')) dir.z -= 1
      if (keys.has('KeyS') || keys.has('ArrowDown')) dir.z += 1
      if (keys.has('KeyA') || keys.has('ArrowLeft')) dir.x -= 1
      if (keys.has('KeyD') || keys.has('ArrowRight')) dir.x += 1

      if (dir.length() > 0) {
        dir.normalize()
        dir.applyQuaternion(camera.quaternion)
        dir.y = 0
        camera.position.add(dir.multiplyScalar(speed * 0.016))
      }

      animId = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(animId)
  }, [isWalkMode, camera])

  if (isWalkMode) {
    return <PointerLockControls ref={pointerRef} />
  }

  return (
    <OrbitControls
      ref={orbitRef}
      target={[0, 1.5, 0]}
      maxPolarAngle={Math.PI / 2.2}
      minDistance={0.5}
      maxDistance={30}
    />
  )
}
