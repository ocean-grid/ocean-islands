"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * A large animated water plane. Gerstner-ish summed sine waves displace the
 * vertices; the fragment shader fakes depth colour + a sun specular highlight.
 * No textures required, so it works offline.
 */
export function Ocean() {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color("#06283d") },
        uShallow: { value: new THREE.Color("#1b6ca8") },
        uSun: { value: new THREE.Vector3(60, 80, 40) },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying float vWave;
        varying vec3 vNormalW;
        varying vec3 vPosW;

        float wave(vec2 p) {
          float w = 0.0;
          w += sin(p.x * 0.18 + uTime * 0.9) * 0.6;
          w += sin(p.y * 0.22 - uTime * 0.7) * 0.5;
          w += sin((p.x + p.y) * 0.12 + uTime * 1.3) * 0.35;
          return w;
        }

        void main() {
          vec3 pos = position;
          float h = wave(pos.xy);
          pos.z += h;
          vWave = h;

          // approximate normal via finite differences
          float e = 1.0;
          float hx = wave(pos.xy + vec2(e, 0.0));
          float hy = wave(pos.xy + vec2(0.0, e));
          vec3 n = normalize(vec3(h - hx, h - hy, 1.0));

          vec4 worldPos = modelMatrix * vec4(pos, 1.0);
          vPosW = worldPos.xyz;
          vNormalW = normalize(mat3(modelMatrix) * n);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uDeep;
        uniform vec3 uShallow;
        uniform vec3 uSun;
        varying float vWave;
        varying vec3 vNormalW;
        varying vec3 vPosW;

        void main() {
          float crest = smoothstep(-0.6, 0.9, vWave);
          vec3 base = mix(uDeep, uShallow, crest);

          vec3 toSun = normalize(uSun - vPosW);
          vec3 viewDir = normalize(cameraPosition - vPosW);
          vec3 halfV = normalize(toSun + viewDir);
          float spec = pow(max(dot(vNormalW, halfV), 0.0), 60.0);

          float fres = pow(1.0 - max(dot(vNormalW, viewDir), 0.0), 3.0);
          vec3 col = base + spec * 0.6 + fres * 0.15;
          gl_FragColor = vec4(col, 0.92);
        }
      `,
      transparent: true,
    });
  }, []);

  useFrame((_, dt) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += dt;
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.2} receiveShadow>
      <planeGeometry args={[400, 400, 200, 200]} />
      <primitive object={material} ref={matRef} attach="material" />
    </mesh>
  );
}
