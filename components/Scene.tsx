"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Sky, Environment, Float } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import type { PlacedIsland } from "@/lib/types";
import { Ocean } from "./Ocean";
import { Island } from "./Island";
import { Core } from "./Core";
import { Flows } from "./Flows";

interface Props {
  islands: PlacedIsland[];
  activeDistrict: string | null;
  query: string;
  selectedId: string | null;
  onSelect: (island: PlacedIsland) => void;
}

export function Scene({ islands, activeDistrict, query, selectedId, onSelect }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const q = query.trim().toLowerCase();

  function isDimmed(isl: PlacedIsland) {
    if (activeDistrict && isl.district !== activeDistrict) return true;
    if (q) {
      const hay = `${isl.name} ${isl.description} ${(isl.tags ?? []).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return true;
    }
    return false;
  }
  const isActive = (id: string) => {
    const isl = islands.find((i) => i.id === id);
    return isl ? !isDimmed(isl) : false;
  };

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 38, 72], fov: 42 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ scene }) => {
        scene.fog = new THREE.FogExp2("#7fb6d6", 0.0055);
      }}
    >
      <Sky sunPosition={[70, 24, 30]} turbidity={8} rayleigh={2.2} mieCoefficient={0.006} mieDirectionalG={0.85} />
      <Environment preset="sunset" />

      <ambientLight intensity={0.45} />
      <hemisphereLight args={["#cdeaff", "#06283d", 0.6]} />
      <directionalLight
        position={[70, 90, 30]}
        intensity={1.7}
        color="#fff2dd"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-90}
        shadow-camera-right={90}
        shadow-camera-top={90}
        shadow-camera-bottom={-90}
      />
      {/* cool rim light from the opposite side */}
      <directionalLight position={[-50, 30, -40]} intensity={0.5} color="#4fd2ff" />

      <Ocean />

      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.4}>
        <Core />
      </Float>

      <Flows islands={islands} isActive={isActive} highlightId={hovered ?? selectedId} />

      {islands.map((isl) => (
        <Island
          key={isl.id}
          island={isl}
          dimmed={isDimmed(isl)}
          selected={selectedId === isl.id}
          onSelect={onSelect}
          onHover={setHovered}
        />
      ))}

      <OrbitControls
        enablePan
        autoRotate
        autoRotateSpeed={0.35}
        minDistance={24}
        maxDistance={150}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 4, 0]}
      />

      <EffectComposer>
        <Bloom mipmapBlur intensity={0.8} luminanceThreshold={0.55} luminanceSmoothing={0.2} />
        <Vignette eskil={false} offset={0.25} darkness={0.7} />
      </EffectComposer>
    </Canvas>
  );
}
