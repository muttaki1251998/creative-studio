'use client'

import { Suspense, useCallback, useEffect, useMemo, useRef } from 'react'
import { Canvas, ThreeEvent, useThree } from '@react-three/fiber'
import { ContactShadows, Environment } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { useRoomStore } from '@/store/roomStore'
import { FurnitureItem } from './FurnitureItem'
import { IkeaRoomGeometry, ROOM_HALF } from './IkeaRoomGeometry'

function SceneContent() {
  const { placedItems, selectedItemId, setSelectedItemId, updateItemPosition } = useRoomStore()
  const dragItemId = useRef<string | null>(null)
  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), [])

  const { camera, gl } = useThree()

  useEffect(() => {
    const canvas = gl.domElement
    const raycaster = new THREE.Raycaster()
    const target = new THREE.Vector3()

    const onPointerMove = (e: PointerEvent) => {
      if (!dragItemId.current) return

      const rect = canvas.getBoundingClientRect()
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      )

      raycaster.setFromCamera(ndc, camera)
      if (raycaster.ray.intersectPlane(dragPlane, target)) {
        updateItemPosition(dragItemId.current, [
          Math.max(-ROOM_HALF.x, Math.min(ROOM_HALF.x, target.x)),
          0,
          Math.max(-ROOM_HALF.z, Math.min(ROOM_HALF.z, target.z)),
        ])
      }
    }

    const onPointerUp = () => {
      dragItemId.current = null
    }

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)

    return () => {
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
    }
  }, [camera, dragPlane, gl, updateItemPosition])

  const handleDragStart = useCallback(
    (e: ThreeEvent<PointerEvent>, id: string) => {
      e.stopPropagation()
      dragItemId.current = id
      setSelectedItemId(id)
    },
    [setSelectedItemId]
  )

  const handleSelect = useCallback((id: string) => setSelectedItemId(id), [setSelectedItemId])
  const handleBackgroundClick = useCallback(() => setSelectedItemId(null), [setSelectedItemId])

  return (
    <>
      <Suspense fallback={null}>
        <Environment preset="city" />
      </Suspense>

      <ambientLight intensity={0.24} color="#f6f2ec" />
      <hemisphereLight intensity={0.42} groundColor="#746657" color="#f6f4ef" />
      <directionalLight
        castShadow
        position={[5.4, 5.7, 1.4]}
        intensity={1.55}
        color="#fff4e6"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />
      <directionalLight position={[-4, 3.4, -4]} intensity={0.18} color="#d6def2" />

      <IkeaRoomGeometry />

      {placedItems.map((item) => (
        <FurnitureItem
          key={item.id}
          item={item}
          isSelected={selectedItemId === item.id}
          onDragStart={handleDragStart}
          onSelect={handleSelect}
        />
      ))}

      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.36}
        scale={8}
        blur={2.8}
        far={8}
        resolution={1024}
        color="#3d332c"
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} onClick={handleBackgroundClick}>
        <planeGeometry args={[30, 30]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <EffectComposer>
        <Bloom
          intensity={0.18}
          luminanceThreshold={0.92}
          luminanceSmoothing={0.14}
          mipmapBlur
        />
        <Vignette offset={0.22} darkness={0.22} />
      </EffectComposer>
    </>
  )
}

export function ShowroomScene() {
  return (
    <Canvas
      shadows
      gl={{
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
        antialias: true,
      }}
      camera={{ position: [-0.8, 2.25, 8.2], fov: 37 }}
      className="w-full h-full"
      style={{ background: '#d8d5cf' }}
    >
      <SceneContent />
    </Canvas>
  )
}
