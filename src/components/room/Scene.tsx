'use client'

import { Suspense, useEffect, useMemo, useRef, useCallback } from 'react'
import { Canvas, ThreeEvent, useThree } from '@react-three/fiber'
import { OrbitControls, ContactShadows, Environment } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { useRoomStore } from '@/store/roomStore'
import { RoomGeometry, ROOM_HALF } from './RoomGeometry'
import { FurnitureItem } from './FurnitureItem'

// ─── SceneContent lives inside <Canvas> so it can use useThree ───────────────

function SceneContent() {
  const { placedItems, selectedItemId, setSelectedItemId, updateItemPosition } = useRoomStore()
  const orbitRef = useRef<React.ComponentRef<typeof OrbitControls>>(null)
  const dragItemId = useRef<string | null>(null)
  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), [])

  const { camera, gl } = useThree()

  // ─── Drag via canvas DOM events + manual raycasting ────────────────────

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
      if (orbitRef.current) {
        ;(orbitRef.current as unknown as { enabled: boolean }).enabled = true
      }
    }

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    return () => {
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
    }
  }, [gl, camera, dragPlane, updateItemPosition])

  // ─── Handlers ──────────────────────────────────────────────────────────

  const handleDragStart = useCallback(
    (e: ThreeEvent<PointerEvent>, id: string) => {
      e.stopPropagation()
      dragItemId.current = id
      setSelectedItemId(id)
      if (orbitRef.current) {
        ;(orbitRef.current as unknown as { enabled: boolean }).enabled = false
      }
    },
    [setSelectedItemId]
  )

  const handleSelect = useCallback((id: string) => setSelectedItemId(id), [setSelectedItemId])
  const handleBackgroundClick = useCallback(() => setSelectedItemId(null), [setSelectedItemId])

  return (
    <>
      {/* ── 1. HDR Environment ───────────────────────────────────────────
          Provides image-based lighting for all PBR materials.
          If the CDN is unavailable, Suspense silently falls back.
          For production: drop a .hdr into /public/hdr/ and swap to:
          <Environment files="/hdr/room.hdr" />                          */}
      <Suspense fallback={null}>
        <Environment preset="apartment" />
      </Suspense>

      {/* ── Lighting (lower intensities — HDR env contributes most) ────── */}
      <ambientLight intensity={0.2} />
      {/* Key light — directional, no shadow map needed (ContactShadows handles it) */}
      <directionalLight position={[4, 6, 3]} intensity={0.7} />
      {/* Cool fill — simulates sky/window bounce */}
      <directionalLight position={[-3, 4, -2]} intensity={0.25} color="#C8D8FF" />

      {/* ── Room ─────────────────────────────────────────────────────────── */}
      <RoomGeometry />

      {/* ── Furniture ────────────────────────────────────────────────────── */}
      {placedItems.map((item) => (
        <FurnitureItem
          key={item.id}
          item={item}
          isSelected={selectedItemId === item.id}
          onDragStart={handleDragStart}
          onSelect={handleSelect}
        />
      ))}

      {/* ── 2. Contact Shadows ───────────────────────────────────────────
          Renders a soft blurred shadow texture on the floor — far more
          realistic than shadow maps for interior furniture.               */}
      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.65}
        scale={10}
        blur={2.5}
        far={8}
        resolution={512}
        color="#1a0f00"
      />

      {/* Transparent floor plane — deselects on empty click */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} onClick={handleBackgroundClick}>
        <planeGeometry args={[30, 30]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* ── Camera ───────────────────────────────────────────────────────── */}
      <OrbitControls
        ref={orbitRef}
        makeDefault
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI / 2.1}
        enablePan={false}
        minDistance={3}
        maxDistance={14}
        target={[0, 0.5, 0]}
      />

      {/* ── 3. Post-processing ───────────────────────────────────────────
          Bloom:   makes the LED ceiling strip glow + adds light bleed
          Vignette: darkens edges for a cinematic / showroom feel         */}
      <EffectComposer>
        <Bloom
          intensity={0.35}
          luminanceThreshold={0.85}
          luminanceSmoothing={0.05}
          mipmapBlur
        />
        <Vignette offset={0.25} darkness={0.5} />
      </EffectComposer>
    </>
  )
}

// ─── Public component — rendered outside Canvas ───────────────────────────────

export function Scene() {
  return (
    <Canvas
      // ── 1b. Tone mapping ─────────────────────────────────────────────
      // ACESFilmicToneMapping = cinematic S-curve, handles HDR → SDR
      // toneMappingExposure = overall brightness multiplier
      gl={{
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
        antialias: true,
      }}
      camera={{ position: [0, 5, 9], fov: 48 }}
      className="w-full h-full"
      style={{ background: '#111111' }}
    >
      <SceneContent />
    </Canvas>
  )
}
