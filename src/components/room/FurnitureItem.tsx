'use client'

import { Suspense, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { PlacedItem } from '@/store/roomStore'

// ─── Placeholder box (used when modelUrl is null or while GLB is loading) ───

type PlaceholderProps = { item: PlacedItem; isSelected: boolean }

function PlaceholderMesh({ item, isSelected }: PlaceholderProps) {
  const [w, h, d] = item.dimensions
  return (
    <group>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={item.color}
          roughness={0.7}
          metalness={0.05}
          emissive={isSelected ? new THREE.Color(item.color) : new THREE.Color('#000000')}
          emissiveIntensity={isSelected ? 0.3 : 0}
        />
      </mesh>

      {/* Selection ring on the floor */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[Math.max(w, d) * 0.55, Math.max(w, d) * 0.65, 48]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}

// ─── GLB model loader ────────────────────────────────────────────────────────

function GLBModel({ url, isSelected }: { url: string; isSelected: boolean }) {
  const { scene } = useGLTF(url)
  const cloned = useMemo(() => scene.clone(true), [scene])

  // Compute bounding box to get dimensions for the selection ring
  const box = useMemo(() => new THREE.Box3().setFromObject(cloned), [cloned])
  const size = useMemo(() => box.getSize(new THREE.Vector3()), [box])

  return (
    <group>
      <primitive object={cloned} castShadow receiveShadow />
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry
            args={[Math.max(size.x, size.z) * 0.55, Math.max(size.x, size.z) * 0.65, 48]}
          />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}

// ─── Public component ────────────────────────────────────────────────────────

type Props = {
  item: PlacedItem
  isSelected: boolean
  onDragStart: (e: ThreeEvent<PointerEvent>, id: string) => void
  onSelect: (id: string) => void
}

export function FurnitureItem({ item, isSelected, onDragStart, onSelect }: Props) {
  return (
    <group
      position={item.position}
      rotation={[0, item.rotation, 0]}
      onPointerDown={(e) => {
        e.stopPropagation()
        onDragStart(e, item.id)
      }}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(item.id)
      }}
    >
      {item.modelUrl ? (
        <Suspense fallback={<PlaceholderMesh item={item} isSelected={isSelected} />}>
          <GLBModel url={item.modelUrl} isSelected={isSelected} />
        </Suspense>
      ) : (
        <PlaceholderMesh item={item} isSelected={isSelected} />
      )}
    </group>
  )
}
