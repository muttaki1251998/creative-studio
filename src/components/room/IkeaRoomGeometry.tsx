'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { useRoomStore } from '@/store/roomStore'

export const ROOM = { width: 8.8, depth: 8.4, height: 3.25 }
export const ROOM_HALF = { x: ROOM.width / 2 - 0.65, z: ROOM.depth / 2 - 0.65 }

function createConcreteTextures() {
  const width = 1024
  const height = 1024
  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = width
  colorCanvas.height = height
  const colorCtx = colorCanvas.getContext('2d')

  const normalCanvas = document.createElement('canvas')
  normalCanvas.width = width
  normalCanvas.height = height
  const normalCtx = normalCanvas.getContext('2d')

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = width
  roughCanvas.height = height
  const roughCtx = roughCanvas.getContext('2d')

  if (!colorCtx || !normalCtx || !roughCtx) {
    const fallback = new THREE.CanvasTexture(colorCanvas)
    return [fallback, fallback, fallback] as const
  }

  colorCtx.fillStyle = '#d7d5cf'
  colorCtx.fillRect(0, 0, width, height)
  roughCtx.fillStyle = '#b6b6b6'
  roughCtx.fillRect(0, 0, width, height)
  normalCtx.fillStyle = '#8080ff'
  normalCtx.fillRect(0, 0, width, height)

  for (let i = 0; i < 7000; i += 1) {
    const x = Math.random() * width
    const y = Math.random() * height
    const size = Math.random() * 3 + 1
    const shade = 200 + Math.random() * 35
    const alpha = 0.03 + Math.random() * 0.04
    colorCtx.fillStyle = `rgba(${shade}, ${shade - 3}, ${shade - 6}, ${alpha})`
    colorCtx.fillRect(x, y, size, size)

    const rough = 135 + Math.random() * 40
    roughCtx.fillStyle = `rgb(${rough}, ${rough}, ${rough})`
    roughCtx.fillRect(x, y, size, size)
  }

  for (let panel = 1; panel < 4; panel += 1) {
    const x = (width / 4) * panel
    colorCtx.fillStyle = 'rgba(160, 155, 148, 0.13)'
    colorCtx.fillRect(x, 0, 3, height)
    roughCtx.fillStyle = 'rgb(190, 190, 190)'
    roughCtx.fillRect(x, 0, 3, height)
  }

  for (let panel = 1; panel < 3; panel += 1) {
    const y = (height / 3) * panel
    colorCtx.fillStyle = 'rgba(168, 164, 158, 0.1)'
    colorCtx.fillRect(0, y, width, 3)
    roughCtx.fillStyle = 'rgb(188, 188, 188)'
    roughCtx.fillRect(0, y, width, 3)
  }

  const colorTexture = new THREE.CanvasTexture(colorCanvas)
  colorTexture.wrapS = THREE.RepeatWrapping
  colorTexture.wrapT = THREE.RepeatWrapping
  colorTexture.repeat.set(1.1, 0.85)
  colorTexture.colorSpace = THREE.SRGBColorSpace

  const normalTexture = new THREE.CanvasTexture(normalCanvas)
  normalTexture.wrapS = THREE.RepeatWrapping
  normalTexture.wrapT = THREE.RepeatWrapping
  normalTexture.repeat.copy(colorTexture.repeat)

  const roughTexture = new THREE.CanvasTexture(roughCanvas)
  roughTexture.wrapS = THREE.RepeatWrapping
  roughTexture.wrapT = THREE.RepeatWrapping
  roughTexture.repeat.copy(colorTexture.repeat)

  return [colorTexture, normalTexture, roughTexture] as const
}

function createWoodFloorTextures() {
  const width = 1024
  const height = 1024
  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = width
  colorCanvas.height = height
  const colorCtx = colorCanvas.getContext('2d')

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = width
  roughCanvas.height = height
  const roughCtx = roughCanvas.getContext('2d')

  if (!colorCtx || !roughCtx) {
    const fallback = new THREE.CanvasTexture(colorCanvas)
    return [fallback, fallback] as const
  }

  colorCtx.fillStyle = '#7d746a'
  colorCtx.fillRect(0, 0, width, height)
  roughCtx.fillStyle = '#8d8d8d'
  roughCtx.fillRect(0, 0, width, height)

  const planks = 14
  const plankW = width / planks
  for (let col = 0; col < planks; col += 1) {
    const x = col * plankW
    const base = 96 + Math.random() * 18
    colorCtx.fillStyle = `rgb(${base}, ${base - 6}, ${base - 10})`
    colorCtx.fillRect(x, 0, plankW, height)

    for (let i = 0; i < 190; i += 1) {
      const y = Math.random() * height
      const grainAlpha = 0.04 + Math.random() * 0.05
      colorCtx.fillStyle = `rgba(35, 24, 18, ${grainAlpha})`
      colorCtx.fillRect(x + Math.random() * plankW, y, Math.random() * 18 + 10, 1)
    }

    colorCtx.fillStyle = 'rgba(220, 210, 195, 0.08)'
    colorCtx.fillRect(x, 0, 2, height)

    const rough = 120 + Math.random() * 25
    roughCtx.fillStyle = `rgb(${rough}, ${rough}, ${rough})`
    roughCtx.fillRect(x, 0, plankW, height)
    roughCtx.fillStyle = 'rgb(170, 170, 170)'
    roughCtx.fillRect(x, 0, 2, height)
  }

  const colorTexture = new THREE.CanvasTexture(colorCanvas)
  colorTexture.wrapS = THREE.RepeatWrapping
  colorTexture.wrapT = THREE.RepeatWrapping
  colorTexture.repeat.set(1.4, 1.4)
  colorTexture.colorSpace = THREE.SRGBColorSpace

  const roughTexture = new THREE.CanvasTexture(roughCanvas)
  roughTexture.wrapS = THREE.RepeatWrapping
  roughTexture.wrapT = THREE.RepeatWrapping
  roughTexture.repeat.copy(colorTexture.repeat)

  return [colorTexture, roughTexture] as const
}

export function IkeaRoomGeometry() {
  const wallColor = useRoomStore((s) => s.wallColor)
  const floorColor = useRoomStore((s) => s.floorColor)

  const [concreteMap, concreteNormalMap, concreteRoughnessMap] = useMemo(
    () => createConcreteTextures(),
    []
  )
  const [floorMap, floorRoughnessMap] = useMemo(() => createWoodFloorTextures(), [])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.035, 0]} receiveShadow>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshStandardMaterial
          color={floorColor}
          map={floorMap}
          roughnessMap={floorRoughnessMap}
          roughness={0.72}
          metalness={0.02}
          envMapIntensity={0.7}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -0.35]} receiveShadow>
        <planeGeometry args={[3.4, 2.45]} />
        <meshStandardMaterial color="#dad3c9" roughness={0.98} />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height, 0]}>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshStandardMaterial color="#f3f0eb" roughness={1} />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height - 0.18, -0.25]}>
        <planeGeometry args={[6.4, 5.2]} />
        <meshStandardMaterial color="#ece7e0" roughness={1} />
      </mesh>

      <mesh position={[0, ROOM.height - 0.19, -0.25]}>
        <boxGeometry args={[6.4, 0.04, 5.2]} />
        <meshStandardMaterial color="#faf8f3" emissive="#fff8ef" emissiveIntensity={0.8} />
      </mesh>

      <mesh position={[0, ROOM.height / 2, -ROOM.depth / 2 + 0.04]} receiveShadow>
        <boxGeometry args={[ROOM.width, ROOM.height, 0.08]} />
        <meshStandardMaterial
          color={wallColor}
          map={concreteMap}
          normalMap={concreteNormalMap}
          normalScale={new THREE.Vector2(0.3, 0.3)}
          roughnessMap={concreteRoughnessMap}
          roughness={0.96}
          envMapIntensity={0.22}
        />
      </mesh>

      <mesh position={[-ROOM.width / 2 + 0.04, ROOM.height / 2, 0]} receiveShadow>
        <boxGeometry args={[0.08, ROOM.height, ROOM.depth]} />
        <meshStandardMaterial
          color={wallColor}
          map={concreteMap}
          normalMap={concreteNormalMap}
          normalScale={new THREE.Vector2(0.24, 0.24)}
          roughnessMap={concreteRoughnessMap}
          roughness={0.96}
        />
      </mesh>

      <mesh position={[ROOM.width / 2 - 0.04, ROOM.height / 2, 0]} receiveShadow>
        <boxGeometry args={[0.08, ROOM.height, ROOM.depth]} />
        <meshStandardMaterial
          color="#c4c2bd"
          map={concreteMap}
          normalMap={concreteNormalMap}
          normalScale={new THREE.Vector2(0.18, 0.18)}
          roughnessMap={concreteRoughnessMap}
          roughness={0.97}
        />
      </mesh>

      <mesh position={[ROOM.width / 2 - 0.05, ROOM.height / 2, 0.55]}>
        <boxGeometry args={[0.18, ROOM.height, 1.35]} />
        <meshStandardMaterial color="#bdb8b0" roughness={0.94} />
      </mesh>

      <mesh position={[ROOM.width / 2 - 0.05, ROOM.height / 2, -2.55]}>
        <boxGeometry args={[0.18, ROOM.height, 1.8]} />
        <meshStandardMaterial color="#bdb8b0" roughness={0.94} />
      </mesh>

      <mesh position={[ROOM.width / 2 - 0.05, ROOM.height - 0.38, -0.92]}>
        <boxGeometry args={[0.18, 0.48, 1.95]} />
        <meshStandardMaterial color="#6d675f" roughness={0.54} metalness={0.18} />
      </mesh>

      <mesh position={[ROOM.width / 2 - 0.045, 1.2, -0.92]}>
        <planeGeometry args={[1.95, 1.58]} />
        <meshPhysicalMaterial
          color="#dbe8ee"
          transparent
          opacity={0.2}
          roughness={0.03}
          metalness={0}
          transmission={0.88}
          thickness={0.02}
          ior={1.45}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROOM.width / 2 + 1.2, -0.03, -0.92]}>
        <planeGeometry args={[3.2, 2.1]} />
        <meshStandardMaterial color="#d6d4cf" roughness={0.9} />
      </mesh>

      <mesh position={[ROOM.width / 2 + 0.9, 1.2, -0.92]}>
        <planeGeometry args={[3.2, 2.4]} />
        <meshBasicMaterial color="#d9e6ee" />
      </mesh>

      <mesh position={[0, 1.46, -ROOM.depth / 2 + 0.085]}>
        <planeGeometry args={[1.55, 0.72]} />
        <meshBasicMaterial color="#c8c0b3" transparent opacity={0.28} />
      </mesh>

      <mesh position={[0, 0.045, -ROOM.depth / 2 + 0.045]}>
        <boxGeometry args={[ROOM.width, 0.09, 0.03]} />
        <meshStandardMaterial color="#f2efea" roughness={0.88} />
      </mesh>

      <mesh position={[-ROOM.width / 2 + 0.045, 0.045, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[ROOM.depth, 0.09, 0.03]} />
        <meshStandardMaterial color="#f2efea" roughness={0.88} />
      </mesh>
    </group>
  )
}
