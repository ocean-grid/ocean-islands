"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Sky, Environment } from "@react-three/drei";
import * as THREE from "three";
import type { PlacedIsland } from "@/lib/types";
import { Ocean } from "./Ocean";
import { Island } from "./Island";

interface Props {
  islands: PlacedIsland[];
  activeDistrict: string | null;
  query: string;
  selectedId: string | null;
  onSelect: (island: PlacedIsland) => void;
}

export function Scene({ islands, activeDistrict, query, selectedId, onSelect }: Props) {
  const q = query.trim().toLowerCase();

  function isDimmed(isl: PlacedIsland) {
    if (activeDistrict && isl.district !== activeDistrict) return true;
    if (q) {
      const hay = `${isl.name} ${isl.description} ${(isl.tags ?? []).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return true;
    }
    return false;
  }

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 34, 64], fov: 45 }}
      gl={{ antialias: true }}
      onCreated={({ scene }) => {
        scene.fog = new THREE.FogExp2("#9cc4d6", 0.006);
      }}
    >
      <Sky sunPosition={[60, 40, 40]} turbidity={6} rayleigh={1.2} mieCoefficient={0.005} />
      <Environment preset="sunset" />

      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#bfe3ff", "#0a2e44", 0.6]} />
      <directionalLight
        position={[60, 80, 40]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-80}
        shadow-camera-right={80}
        shadow-camera-top={80}
        shadow-camera-bottom={-80}
      />

      <Ocean />

      {islands.map((isl) => (
        <Island
          key={isl.id}
          island={isl}
          dimmed={isDimmed(isl)}
          selected={selectedId === isl.id}
          onSelect={onSelect}
        />
      ))}

      <OrbitControls
        enablePan
        minDistance={20}
        maxDistance={140}
        maxPolarAngle={Math.PI / 2.15}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
}
