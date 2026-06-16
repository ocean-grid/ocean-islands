"use client";

import { useMemo } from "react";
import * as THREE from "three";

let cached: THREE.CanvasTexture | null = null;

/** A soft radial-gradient sprite texture, built once and reused. */
function glowTexture(): THREE.CanvasTexture {
  if (cached) return cached;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.5)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  cached = new THREE.CanvasTexture(canvas);
  return cached;
}

/**
 * Additive glow halo — fakes a bloom-style bleed around emissive elements
 * without any post-processing (which was causing full-screen flicker).
 */
export function Glow({
  color,
  size = 3,
  opacity = 0.6,
}: {
  color: THREE.ColorRepresentation;
  size?: number;
  opacity?: number;
}) {
  const tex = useMemo(() => glowTexture(), []);
  return (
    <sprite scale={[size, size, 1]}>
      <spriteMaterial
        map={tex}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}
