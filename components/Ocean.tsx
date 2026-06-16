"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Stylised water plane. Multi-octave summed sine waves displace the surface
 * (with a little horizontal sway for a Gerstner-ish curl); the fragment shader
 * builds a depth gradient, foam on the crests, a sky-fresnel reflection and a
 * sharp sun glint. No textures, so it runs anywhere.
 */
export function Ocean() {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color("#021c33") },
        uMid: { value: new THREE.Color("#0a5e86") },
        uShallow: { value: new THREE.Color("#27c4c4") },
        uFoam: { value: new THREE.Color("#dffbff") },
        uSky: { value: new THREE.Color("#bfe8ff") },
        uSun: { value: new THREE.Vector3(70, 60, 30) },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying float vWave;
        varying vec3 vNormalW;
        varying vec3 vPosW;

        // summed sines -> height at a point
        float waveH(vec2 p) {
          float t = uTime;
          float h = 0.0;
          h += sin(p.x * 0.16 + t * 0.85) * 0.55;
          h += sin(p.y * 0.21 - t * 0.65) * 0.45;
          h += sin((p.x + p.y) * 0.11 + t * 1.20) * 0.30;
          h += sin((p.x - p.y) * 0.27 - t * 1.55) * 0.16;
          h += sin(p.x * 0.45 + p.y * 0.33 + t * 2.10) * 0.08;
          return h;
        }

        void main() {
          vec3 pos = position;
          float h = waveH(pos.xy);
          pos.z += h;
          // subtle horizontal curl toward the crests
          pos.x += h * 0.12;
          vWave = h;

          float e = 0.75;
          float hx = waveH(pos.xy + vec2(e, 0.0));
          float hy = waveH(pos.xy + vec2(0.0, e));
          vec3 n = normalize(vec3(h - hx, h - hy, e));

          vec4 worldPos = modelMatrix * vec4(pos, 1.0);
          vPosW = worldPos.xyz;
          vNormalW = normalize(mat3(modelMatrix) * n);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uDeep, uMid, uShallow, uFoam, uSky, uSun;
        varying float vWave;
        varying vec3 vNormalW;
        varying vec3 vPosW;

        void main() {
          // depth gradient by wave height
          float crest = smoothstep(-0.7, 0.9, vWave);
          vec3 base = mix(uDeep, uMid, smoothstep(0.0, 0.45, crest));
          base = mix(base, uShallow, smoothstep(0.55, 1.0, crest));

          vec3 viewDir = normalize(cameraPosition - vPosW);
          vec3 toSun = normalize(uSun - vPosW);
          vec3 halfV = normalize(toSun + viewDir);

          // sky reflection at grazing angles
          float fres = pow(1.0 - max(dot(vNormalW, viewDir), 0.0), 3.0);
          base = mix(base, uSky, fres * 0.55);

          // sun glint
          float spec = pow(max(dot(vNormalW, halfV), 0.0), 90.0);

          // foam on the steep crests
          float foam = smoothstep(0.78, 1.0, crest);
          foam *= 0.6 + 0.4 * sin(vPosW.x * 0.8 + vPosW.z * 0.8 + uTime * 2.0);
          base = mix(base, uFoam, clamp(foam, 0.0, 1.0) * 0.7);

          // fine sparkle
          float sparkle = pow(max(dot(vNormalW, halfV), 0.0), 400.0);

          vec3 col = base + spec * 0.9 + sparkle * 1.2;
          gl_FragColor = vec4(col, 0.95);
        }
      `,
      transparent: true,
    });
  }, []);

  useFrame((_, dt) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += dt;
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.15} receiveShadow>
      <planeGeometry args={[600, 600, 320, 320]} />
      <primitive object={material} ref={matRef} attach="material" />
    </mesh>
  );
}
