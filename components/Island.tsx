"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { PlacedIsland } from "@/lib/types";
import { DISTRICT_BY_ID } from "@/lib/districts";
import { Glow } from "./Glow";

interface Props {
  island: PlacedIsland;
  dimmed: boolean;
  selected: boolean;
  onSelect: (island: PlacedIsland) => void;
  onHover: (id: string | null) => void;
}

/**
 * One agent-island: a sandy shelf, a couple of stepped grassy tiers, a rocky
 * peak tinted by its current, and a floating emissive crystal that pulses with
 * the agent's energy. Low-poly (flatShading) but layered so it reads richly.
 */
export function Island({ island, dimmed, selected, onSelect, onHover }: Props) {
  const group = useRef<THREE.Group>(null);
  const crystal = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const district = DISTRICT_BY_ID[island.district];
  const h = district.hue / 360;
  const colors = useMemo(
    () => ({
      sand: new THREE.Color().setHSL(0.11, 0.5, 0.78),
      shore: new THREE.Color().setHSL(h, 0.35, 0.5),
      land: new THREE.Color().setHSL(h, 0.42, 0.4),
      rock: new THREE.Color().setHSL(h, 0.3, 0.28),
      crystal: new THREE.Color().setHSL(h, 0.7, 0.62),
    }),
    [h]
  );

  const s = island.scale;
  const seed = island.seed;
  const energy = island.energy ?? 0.5;
  const sides = 6 + Math.floor(seed * 3); // 6..8 -> varied silhouettes
  const spin = (seed - 0.5) * Math.PI;
  const phase = island.position[0] + island.position[2];
  const opacity = dimmed ? 0.18 : 1;

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.position.y = Math.sin(t * 0.7 + phase) * 0.22;
    const target = hovered || selected ? 1.14 : 1;
    const cur = group.current.scale.x;
    const next = cur + (target - cur) * 0.12;
    group.current.scale.setScalar(next);
    if (crystal.current) {
      crystal.current.rotation.y = t * 0.5;
      // gentle, slow breathing — not a blink
      const pulse = 0.85 + 0.15 * Math.sin(t * 0.9 + phase);
      (crystal.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
        (dimmed ? 0.4 : 1.2) * pulse;
    }
  });

  return (
    <group position={island.position}>
      <group
        ref={group}
        rotation-y={spin}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(island.id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(null);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(island);
        }}
      >
        {/* sandy shelf just under the surface */}
        <mesh position-y={0.05 * s} castShadow receiveShadow>
          <cylinderGeometry args={[3.0 * s, 3.6 * s, 0.5 * s, sides]} />
          <meshStandardMaterial color={colors.sand} transparent opacity={opacity} flatShading />
        </mesh>
        {/* shoreline tier */}
        <mesh position-y={0.55 * s} castShadow receiveShadow>
          <cylinderGeometry args={[2.4 * s, 2.9 * s, 0.6 * s, sides]} />
          <meshStandardMaterial color={colors.shore} transparent opacity={opacity} flatShading />
        </mesh>
        {/* grassy land */}
        <mesh position-y={1.2 * s} castShadow receiveShadow>
          <cylinderGeometry args={[1.7 * s, 2.4 * s, 0.9 * s, sides]} />
          <meshStandardMaterial color={colors.land} transparent opacity={opacity} flatShading />
        </mesh>
        {/* rocky peak */}
        <mesh position-y={2.3 * s} rotation-y={seed * 2.0} castShadow>
          <coneGeometry args={[1.5 * s, 2.2 * s, sides]} />
          <meshStandardMaterial color={colors.rock} transparent opacity={opacity} flatShading />
        </mesh>
        {/* floating energy crystal */}
        <group position-y={(3.9 + seed * 0.4) * s}>
          <mesh ref={crystal}>
            <octahedronGeometry args={[0.55 * s, 0]} />
            <meshStandardMaterial
              color={colors.crystal}
              emissive={colors.crystal}
              emissiveIntensity={1.2}
              flatShading
              roughness={0.2}
              metalness={0.1}
              toneMapped={false}
            />
          </mesh>
          <Glow color={colors.crystal} size={2.6 * s} opacity={dimmed ? 0.12 : 0.55} />
        </group>

        {/* marker for user-linked agents (new islands) */}
        {island.linked && (
          <group>
            <mesh position-y={0.14} rotation-x={-Math.PI / 2}>
              <ringGeometry args={[3.5 * s, 3.9 * s, 40]} />
              <meshBasicMaterial color="#5fe1c4" transparent opacity={0.5} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[1.0 * s, (4.7 + seed * 0.4) * s, 0]}>
              <boxGeometry args={[0.06 * s, 1.4 * s, 0.06 * s]} />
              <meshStandardMaterial color="#cfeaff" />
            </mesh>
            <mesh position={[1.36 * s, (5.2 + seed * 0.4) * s, 0]}>
              <planeGeometry args={[0.7 * s, 0.45 * s]} />
              <meshStandardMaterial
                color="#5fe1c4"
                emissive="#5fe1c4"
                emissiveIntensity={0.6}
                side={THREE.DoubleSide}
                toneMapped={false}
              />
            </mesh>
          </group>
        )}

        {/* glow halo on the water when selected/hovered */}
        {(selected || hovered) && (
          <mesh position-y={0.12} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[3.3 * s, 4.0 * s, 40]} />
            <meshBasicMaterial
              color={colors.crystal}
              transparent
              opacity={selected ? 0.85 : 0.4}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>

      {!dimmed && (
        <Html position={[0, (5.2 + seed * 0.5) * s, 0]} center distanceFactor={26} occlude={false}>
          <div
            onClick={() => onSelect(island)}
            style={{
              padding: "3px 10px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              whiteSpace: "nowrap",
              color: "#eaf6ff",
              background: "rgba(4,20,36,0.72)",
              border: `1px solid hsla(${district.hue},70%,62%,0.7)`,
              boxShadow: `0 0 14px hsla(${district.hue},70%,55%,0.35)`,
              backdropFilter: "blur(4px)",
              cursor: "pointer",
              userSelect: "none",
            }}
          >
            {island.name}
          </div>
        </Html>
      )}
    </group>
  );
}
