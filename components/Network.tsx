"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import type { PlacedIsland } from "@/lib/types";
import { DISTRICT_BY_ID } from "@/lib/districts";

interface Edge {
  a: number;
  b: number;
  pa: THREE.Vector3;
  pb: THREE.Vector3;
  color: THREE.Color;
}

interface Props {
  islands: PlacedIsland[];
}

const PACKET_COUNT = 14;

/**
 * Simulated agent-to-agent code network: a faint mesh of links between nearby
 * agents, with glowing packets constantly travelling between them — as if the
 * agents were exchanging code, messages and memory in real time.
 */
export function Network({ islands }: Props) {
  const edges = useMemo<Edge[]>(() => {
    if (islands.length < 2) return [];
    const pts = islands.map((i) => new THREE.Vector3(i.position[0], 3.2 * i.scale, i.position[2]));
    const seen = new Set<string>();
    const out: Edge[] = [];
    islands.forEach((isl, i) => {
      // link each island to its 2 nearest neighbours
      const order = islands
        .map((_, j) => j)
        .filter((j) => j !== i)
        .sort((j, k) => pts[i].distanceTo(pts[j]) - pts[i].distanceTo(pts[k]))
        .slice(0, 2);
      for (const j of order) {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const hue = DISTRICT_BY_ID[isl.district].hue;
        out.push({ a: i, b: j, pa: pts[i], pb: pts[j], color: new THREE.Color().setHSL(hue / 360, 0.7, 0.6) });
      }
    });
    return out;
  }, [islands]);

  if (edges.length === 0) return null;

  return (
    <group>
      {edges.map((e, i) => (
        <Line
          key={i}
          points={[e.pa, e.pb]}
          color={e.color}
          transparent
          opacity={0.12}
          lineWidth={1}
        />
      ))}
      <Packets edges={edges} />
    </group>
  );
}

function Packets({ edges }: { edges: Edge[] }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  // per-packet animation state
  const state = useRef(
    Array.from({ length: PACKET_COUNT }, (_, i) => ({
      edge: i % edges.length,
      t: Math.random(),
      speed: 0.25 + Math.random() * 0.5,
      dir: Math.random() > 0.5 ? 1 : -1,
    }))
  );

  useFrame((_, dt) => {
    for (let i = 0; i < PACKET_COUNT; i++) {
      const m = refs.current[i];
      if (!m) continue;
      const s = state.current[i];
      const e = edges[s.edge];
      if (!e) continue;
      s.t += dt * s.speed;
      if (s.t >= 1) {
        // hop to a new random edge
        s.t = 0;
        s.edge = Math.floor(Math.random() * edges.length);
        s.speed = 0.25 + Math.random() * 0.5;
        s.dir = Math.random() > 0.5 ? 1 : -1;
        const c = edges[s.edge].color;
        (m.material as THREE.MeshBasicMaterial).color.copy(c);
      }
      const tt = s.dir === 1 ? s.t : 1 - s.t;
      m.position.lerpVectors(e.pa, e.pb, tt);
      m.position.y += Math.sin(s.t * Math.PI) * 1.6; // arc up
      const fade = Math.sin(s.t * Math.PI);
      m.scale.setScalar(0.18 + fade * 0.22);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.25 + fade * 0.75;
    }
  });

  return (
    <>
      {Array.from({ length: PACKET_COUNT }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color={edges[i % edges.length].color} transparent toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}
