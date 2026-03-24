'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { useRoomStore } from '@/store/roomStore'

// Room dimensions in metres
export const ROOM = { width: 8, depth: 8, height: 3 }
export const ROOM_HALF = { x: ROOM.width / 2 - 0.5, z: ROOM.depth / 2 - 0.5 }

export function RoomGeometry() {
  const wallColor = useRoomStore((s) => s.wallColor)
  const floorColor = useRoomStore((s) => s.floorColor)

  const [brickMap, brickBumpMap, brickRoughnessMap] = useMemo(() => {
    const width = 1024
    const height = 512
    const brickCanvas = document.createElement('canvas')
    brickCanvas.width = width
    brickCanvas.height = height
    const brickCtx = brickCanvas.getContext('2d')

    const bumpCanvas = document.createElement('canvas')
    bumpCanvas.width = width
    bumpCanvas.height = height
    const bumpCtx = bumpCanvas.getContext('2d')

    const roughCanvas = document.createElement('canvas')
    roughCanvas.width = width
    roughCanvas.height = height
    const roughCtx = roughCanvas.getContext('2d')

    if (!brickCtx || !bumpCtx || !roughCtx) {
      const fallback = new THREE.CanvasTexture(brickCanvas)
      return [fallback, fallback, fallback]
    }

    brickCtx.fillStyle = '#d2bc97'
    brickCtx.fillRect(0, 0, width, height)
    bumpCtx.fillStyle = '#2a2a2a'
    bumpCtx.fillRect(0, 0, width, height)
    roughCtx.fillStyle = '#d0d0d0'
    roughCtx.fillRect(0, 0, width, height)

    const cols = 12
    const rows = 8
    const cellW = width / cols
    const cellH = height / rows
    const mortar = 8

    for (let row = 0; row < rows; row += 1) {
      const offset = row % 2 === 0 ? 0 : cellW / 2
      for (let col = -1; col < cols; col += 1) {
        const x = col * cellW + offset
        const y = row * cellH
        const brickX = x + mortar / 2
        const brickY = y + mortar / 2
        const brickW = cellW - mortar
        const brickH = cellH - mortar

        const hue = 34 + Math.random() * 4
        const sat = 36 + Math.random() * 8
        const lit = 58 + Math.random() * 10
        brickCtx.fillStyle = `hsl(${hue} ${sat}% ${lit}%)`
        brickCtx.fillRect(brickX, brickY, brickW, brickH)

        brickCtx.globalAlpha = 0.12
        brickCtx.fillStyle = '#6e5436'
        for (let i = 0; i < 22; i += 1) {
          const streakX = brickX + Math.random() * brickW
          const streakY = brickY + Math.random() * brickH
          brickCtx.fillRect(streakX, streakY, 2 + Math.random() * 12, 1 + Math.random() * 3)
        }
        brickCtx.globalAlpha = 1

        bumpCtx.fillStyle = '#d8d8d8'
        bumpCtx.fillRect(brickX, brickY, brickW, brickH)

        bumpCtx.fillStyle = '#efefef'
        bumpCtx.fillRect(brickX + 4, brickY + 4, brickW - 8, brickH - 8)

        roughCtx.fillStyle = `rgb(${150 + Math.random() * 30}, ${150 + Math.random() * 30}, ${150 + Math.random() * 30})`
        roughCtx.fillRect(brickX, brickY, brickW, brickH)
      }
    }

    const brickMap = new THREE.CanvasTexture(brickCanvas)
    brickMap.wrapS = THREE.RepeatWrapping
    brickMap.wrapT = THREE.RepeatWrapping
    brickMap.repeat.set(2.8, 1.2)
    brickMap.colorSpace = THREE.SRGBColorSpace

    const brickBumpMap = new THREE.CanvasTexture(bumpCanvas)
    brickBumpMap.wrapS = THREE.RepeatWrapping
    brickBumpMap.wrapT = THREE.RepeatWrapping
    brickBumpMap.repeat.copy(brickMap.repeat)

    const brickRoughnessMap = new THREE.CanvasTexture(roughCanvas)
    brickRoughnessMap.wrapS = THREE.RepeatWrapping
    brickRoughnessMap.wrapT = THREE.RepeatWrapping
    brickRoughnessMap.repeat.copy(brickMap.repeat)

    return [brickMap, brickBumpMap, brickRoughnessMap]
  }, [])

  const [floorMap, floorRoughnessMap] = useMemo(() => {
    const width = 1024
    const height = 1024
    const floorCanvas = document.createElement('canvas')
    floorCanvas.width = width
    floorCanvas.height = height
    const floorCtx = floorCanvas.getContext('2d')

    const roughCanvas = document.createElement('canvas')
    roughCanvas.width = width
    roughCanvas.height = height
    const roughCtx = roughCanvas.getContext('2d')

    if (!floorCtx || !roughCtx) {
      const fallback = new THREE.CanvasTexture(floorCanvas)
      return [fallback, fallback]
    }

    const gradient = floorCtx.createLinearGradient(0, 0, width, height)
    gradient.addColorStop(0, '#f1ece2')
    gradient.addColorStop(0.5, '#e6dfd5')
    gradient.addColorStop(1, '#dcd3c8')
    floorCtx.fillStyle = gradient
    floorCtx.fillRect(0, 0, width, height)

    roughCtx.fillStyle = '#7a7a7a'
    roughCtx.fillRect(0, 0, width, height)

    for (let i = 0; i < 3200; i += 1) {
      const x = Math.random() * width
      const y = Math.random() * height
      const size = Math.random() * 3 + 0.5
      const alpha = Math.random() * 0.12
      floorCtx.fillStyle = `rgba(255,255,255,${alpha})`
      floorCtx.fillRect(x, y, size, size)
      floorCtx.fillStyle = `rgba(120,100,80,${alpha * 0.5})`
      floorCtx.fillRect(x + 1, y + 1, size, size)

      const rough = 110 + Math.random() * 70
      roughCtx.fillStyle = `rgb(${rough}, ${rough}, ${rough})`
      roughCtx.fillRect(x, y, size + 1, size + 1)
    }

    for (let seam = 1; seam < 5; seam += 1) {
      const x = (width / 5) * seam
      floorCtx.fillStyle = 'rgba(120, 110, 100, 0.08)'
      floorCtx.fillRect(x, 0, 2, height)
      roughCtx.fillStyle = 'rgb(210, 210, 210)'
      roughCtx.fillRect(x, 0, 2, height)
    }

    const floorMap = new THREE.CanvasTexture(floorCanvas)
    floorMap.wrapS = THREE.RepeatWrapping
    floorMap.wrapT = THREE.RepeatWrapping
    floorMap.repeat.set(1.5, 1.5)
    floorMap.colorSpace = THREE.SRGBColorSpace

    const floorRoughnessMap = new THREE.CanvasTexture(roughCanvas)
    floorRoughnessMap.wrapS = THREE.RepeatWrapping
    floorRoughnessMap.wrapT = THREE.RepeatWrapping
    floorRoughnessMap.repeat.copy(floorMap.repeat)

    return [floorMap, floorRoughnessMap]
  }, [])

  return (
    <group>
      {/* Floor slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshStandardMaterial
          color={floorColor}
          map={floorMap}
          roughnessMap={floorRoughnessMap}
          roughness={0.18}
          metalness={0.02}
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Subtle reflection plane to push the showroom polish */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshPhysicalMaterial
          color="#f7f2ea"
          transparent
          opacity={0.32}
          roughness={0.08}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.12}
          reflectivity={0.85}
        />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height, 0]}>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshStandardMaterial color="#f6f1e9" roughness={1} />
      </mesh>

      {/* Back brick wall */}
      <mesh position={[0, ROOM.height / 2, -ROOM.depth / 2 + 0.02]} receiveShadow>
        <planeGeometry args={[ROOM.width, ROOM.height]} />
        <meshStandardMaterial
          color={wallColor}
          map={brickMap}
          bumpMap={brickBumpMap}
          bumpScale={0.03}
          roughnessMap={brickRoughnessMap}
          roughness={0.92}
          envMapIntensity={0.25}
        />
      </mesh>

      {/* Left wall */}
      <mesh
        position={[-ROOM.width / 2 + 0.02, ROOM.height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[ROOM.depth, ROOM.height]} />
        <meshStandardMaterial color="#d9d1c6" roughness={0.95} envMapIntensity={0.2} />
      </mesh>

      {/* Window wall architecture */}
      <mesh position={[ROOM.width / 2 - 0.06, ROOM.height / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[ROOM.depth, ROOM.height]} />
        <meshStandardMaterial color="#4c4b47" roughness={0.9} />
      </mesh>

      <mesh position={[ROOM.width / 2 - 0.08, 0.06, 0]}>
        <boxGeometry args={[0.22, 0.12, ROOM.depth]} />
        <meshStandardMaterial color="#5a5751" roughness={0.72} />
      </mesh>

      {[-2.45, -0.75, 0.95, 2.65].map((z) => (
        <group key={z} position={[ROOM.width / 2 - 0.09, ROOM.height / 2, z]}>
          <mesh castShadow>
            <boxGeometry args={[0.08, ROOM.height, 0.12]} />
            <meshStandardMaterial color="#2b2927" roughness={0.55} metalness={0.28} />
          </mesh>
          <mesh position={[0.03, 0, 0]}>
            <planeGeometry args={[ROOM.depth / 4 - 0.16, ROOM.height - 0.18]} />
            <meshPhysicalMaterial
              color="#d9eef7"
              transparent
              opacity={0.18}
              roughness={0.04}
              transmission={0.82}
              thickness={0.03}
              ior={1.45}
            />
          </mesh>
        </group>
      ))}

      <mesh position={[ROOM.width / 2 - 0.12, ROOM.height / 2, 0]}>
        <boxGeometry args={[0.14, ROOM.height, ROOM.depth]} />
        <meshStandardMaterial color="#3e3a37" roughness={0.58} metalness={0.2} />
      </mesh>

      {/* Exterior paving just beyond the glass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROOM.width / 2 + 0.7, -0.01, 0]}>
        <planeGeometry args={[2.2, ROOM.depth + 1]} />
        <meshStandardMaterial color="#ddd8cf" roughness={0.75} />
      </mesh>

      {/* Ceiling LED strip — emissive so Bloom makes it glow */}
      <mesh position={[0, ROOM.height - 0.015, -0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.8, 0.08]} />
        <meshStandardMaterial
          color="#fff8ee"
          emissive="#fff3df"
          emissiveIntensity={2.8}
          roughness={1}
        />
      </mesh>

      {/* Baseboards */}
      <mesh position={[0, 0.04, -ROOM.depth / 2 + 0.01]}>
        <boxGeometry args={[ROOM.width, 0.08, 0.01]} />
        <meshStandardMaterial color="#8b7d69" roughness={0.52} envMapIntensity={0.18} />
      </mesh>
      <mesh position={[-ROOM.width / 2 + 0.01, 0.04, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[ROOM.depth, 0.08, 0.01]} />
        <meshStandardMaterial color="#8b7d69" roughness={0.52} envMapIntensity={0.18} />
      </mesh>
    </group>
  )
}
