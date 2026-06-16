"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import type { PlacedIsland } from "@/lib/types";
import { DISTRICT_BY_ID } from "@/lib/districts";
import { CORE_TARGET } from "./Core";

interface Props {
  islands: PlacedIsland[];
  isActive: (id: string) => boolean;
  highlightId: string | null;
}

const PARTICLES_PER_FLOW = 3;

/**
 * Glowing energy arcs from each agent-island into the $OCEAN core, with light
 * particles travelling inward — the agents building the project, made visible.
 */
export function Flows({ islands, isActive, highlightId }: Props) {
  const flows = useMemo(() => {
    return islands.map((isl) => {
      const start = new THREE.Vector3(isl.position[0], 4 * isl.scale, isl.position[2]);
      const end = CORE_TARGET.clone();
      const mid = start.clone().lerp(end, 0.5);
      mid.y += 6 + isl.scale * 2; // arc upward
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const color = new THREE.Color().setHSL(
        DISTRICT_BY_ID[isl.district].hue / 360,
        0.7,
        0.6
      );
      return {
        id: isl.id,
        energy: isl.energy ?? 0.5,
        points: curve.getPoints(36),
        curve,
        color,
      };
    });
  }, [islands]);

  return (
    <group>
      {flows.map((f) => {
        const active = isActive(f.id);
        const hot = highlightId === f.id;
        return (
          <group key={f.id}>
            <Line
              points={f.points}
              color={f.color}
              transparent
              opacity={active ? (hot ? 0.55 : 0.22) : 0.05}
              lineWidth={hot ? 2 : 1}
            />
            {active &&
              Array.from({ length: PARTICLES_PER_FLOW }).map((_, i) => (
                <FlowParticle
                  key={i}
                  curve={f.curve}
                  color={f.color}
                  offset={i / PARTICLES_PER_FLOW}
                  speed={0.12 + f.energy * 0.22}
                  size={hot ? 0.32 : 0.22}
                />
              ))}
          </group>
        );
      })}
    </group>
  );
}

function FlowParticle({
  curve,
  color,
  offset,
  speed,
  size,
}: {
  curve: THREE.QuadraticBezierCurve3;
  color: THREE.Color;
  offset: number;
  speed: number;
  size: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    // travel island -> core (t goes 1 -> 0)
    const t = 1 - ((state.clock.elapsedTime * speed + offset) % 1);
    const p = curve.getPointAt(t);
    ref.current.position.set(p.x, p.y, p.z);
    const fade = Math.sin(t * Math.PI); // dim at both ends
    (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.3 + fade * 0.7;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[size, 8, 8]} />
      <meshBasicMaterial color={color} transparent toneMapped={false} />
    </mesh>
  );
}
