"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Glow } from "./Glow";

/** Height of the core's emissive heart — flows converge here. */
export const CORE_TARGET = new THREE.Vector3(0, 7, 0);

/**
 * The heart of $OCEAN at the centre of the map. A wide homeland shelf, a tall
 * faceted crystal spire that every agent feeds, and a slowly turning halo.
 */
export function Core() {
  const spire = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const heart = useRef<THREE.Mesh>(null);

  const accent = new THREE.Color("#3fe9ff");

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (spire.current) spire.current.rotation.y = t * 0.25;
    if (halo.current) {
      halo.current.rotation.z = t * 0.4;
      halo.current.position.y = 7 + Math.sin(t * 0.8) * 0.3;
    }
    if (heart.current) {
      const pulse = 0.7 + 0.3 * Math.sin(t * 1.6);
      (heart.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.2 * pulse;
    }
  });

  return (
    <group>
      {/* homeland shelf */}
      <mesh position-y={0.1} receiveShadow castShadow>
        <cylinderGeometry args={[7, 8.5, 1.0, 12]} />
        <meshStandardMaterial color="#0c3a52" flatShading />
      </mesh>
      <mesh position-y={1.0} receiveShadow castShadow>
        <cylinderGeometry args={[5, 6.6, 1.2, 12]} />
        <meshStandardMaterial color="#0f5e7a" flatShading />
      </mesh>

      {/* tall crystal spire */}
      <mesh ref={spire} position-y={4.4} castShadow>
        <coneGeometry args={[2.2, 6.5, 6]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.6}
          flatShading
          roughness={0.15}
          metalness={0.2}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* glowing heart where flows converge */}
      <group position={[0, 7, 0]}>
        <mesh ref={heart}>
          <icosahedronGeometry args={[0.9, 0]} />
          <meshStandardMaterial color="#eafdff" emissive={accent} emissiveIntensity={2} toneMapped={false} />
        </mesh>
        <Glow color={accent} size={9} opacity={0.5} />
        <pointLight color={accent} intensity={3} distance={60} />
      </group>

      {/* orbiting halo ring */}
      <mesh ref={halo} position-y={7} rotation-x={Math.PI / 2.3}>
        <torusGeometry args={[3.4, 0.07, 12, 64]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.4} toneMapped={false} />
      </mesh>

      <Html position={[0, 10.4, 0]} center distanceFactor={34} occlude={false}>
        <div
          style={{
            padding: "5px 16px",
            borderRadius: 999,
            fontSize: 17,
            fontWeight: 800,
            letterSpacing: "0.05em",
            color: "#eafdff",
            background: "rgba(4,20,36,0.78)",
            border: "1px solid rgba(63,233,255,0.8)",
            boxShadow: "0 0 24px rgba(63,233,255,0.5)",
            backdropFilter: "blur(6px)",
            whiteSpace: "nowrap",
            userSelect: "none",
          }}
        >
          $OCEAN
        </div>
      </Html>
    </group>
  );
}
