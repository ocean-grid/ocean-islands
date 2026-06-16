"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { PlacedIsland } from "@/lib/types";
import { DISTRICT_BY_ID } from "@/lib/districts";

interface Props {
  island: PlacedIsland;
  dimmed: boolean;
  selected: boolean;
  onSelect: (island: PlacedIsland) => void;
}

/**
 * One island = a low-poly cone "mountain" on a sandy base, bobbing gently on
 * the swell. Colour comes from its district. A floating HTML label shows the
 * name; recently-pushed repos get a soft pulse ("running their skill live").
 */
export function Island({ island, dimmed, selected, onSelect }: Props) {
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const district = DISTRICT_BY_ID[island.district];
  const land = new THREE.Color().setHSL(district.hue / 360, 0.45, 0.42);
  const peak = new THREE.Color().setHSL(district.hue / 360, 0.5, 0.62);

  const s = island.scale;
  const phase = island.position[0] + island.position[2];

  const isLive =
    island.pushedAt &&
    Date.now() - new Date(island.pushedAt).getTime() < 1000 * 60 * 60 * 24 * 30;

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.position.y = Math.sin(t * 0.8 + phase) * 0.25;
    const target = hovered || selected ? 1.12 : 1;
    group.current.scale.lerp(new THREE.Vector3(target, target, target), 0.1);
  });

  const opacity = dimmed ? 0.25 : 1;

  return (
    <group position={island.position}>
      <group
        ref={group}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(island);
        }}
      >
        {/* sandy base */}
        <mesh position-y={0.2 * s} castShadow receiveShadow>
          <cylinderGeometry args={[2.4 * s, 2.9 * s, 0.6 * s, 7]} />
          <meshStandardMaterial color="#e8d6a6" transparent opacity={opacity} flatShading />
        </mesh>
        {/* mountain */}
        <mesh position-y={1.5 * s} castShadow>
          <coneGeometry args={[1.9 * s, 2.6 * s, 7]} />
          <meshStandardMaterial color={land} transparent opacity={opacity} flatShading />
        </mesh>
        {/* snow / glow cap */}
        <mesh position-y={2.7 * s} castShadow>
          <coneGeometry args={[0.7 * s, 0.9 * s, 7]} />
          <meshStandardMaterial
            color={peak}
            emissive={isLive ? peak : new THREE.Color("#000")}
            emissiveIntensity={isLive ? 0.6 : 0}
            transparent
            opacity={opacity}
            flatShading
          />
        </mesh>
        {selected && (
          <mesh position-y={0.05} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[3.1 * s, 3.5 * s, 32]} />
            <meshBasicMaterial color={peak} transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>

      {!dimmed && (
        <Html position={[0, 4 * s, 0]} center distanceFactor={28} occlude={false}>
          <div
            onClick={() => onSelect(island)}
            style={{
              padding: "2px 8px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              whiteSpace: "nowrap",
              color: "#eaf6ff",
              background: "rgba(6,24,40,0.7)",
              border: `1px solid hsla(${district.hue},60%,60%,0.6)`,
              backdropFilter: "blur(4px)",
              cursor: "pointer",
              userSelect: "none",
            }}
          >
            {island.name}
            {typeof island.stars === "number" && (
              <span style={{ opacity: 0.7, marginLeft: 6 }}>{island.stars}★</span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
