import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useCinematicProgress } from '../animations/scrollStore';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uProgress;

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float radius = length(centered);
    float vignette = 1.0 - smoothstep(0.25, 1.25, radius);
    float waveA = sin(centered.x * 7.0 + centered.y * 3.0 + uTime * 0.18 + uProgress * 5.0);
    float waveB = sin(centered.x * 15.0 - centered.y * 6.0 - uTime * 0.12);
    float filament = smoothstep(0.92, 1.0, waveA * 0.5 + 0.5) * 0.55;
    float gridX = smoothstep(0.96, 1.0, sin(centered.x * 28.0 + uProgress * 2.0) * 0.5 + 0.5);
    float gridY = smoothstep(0.97, 1.0, sin(centered.y * 20.0 - uTime * 0.08) * 0.5 + 0.5);
    float activity = 0.35 + smoothstep(0.28, 0.68, uProgress) * 0.8 - smoothstep(0.82, 1.0, uProgress) * 0.35;
    vec3 color = mix(vec3(0.03, 0.28, 0.72), vec3(0.18, 0.82, 1.0), waveB * 0.5 + 0.5);
    float alpha = (vignette * 0.07 + filament * 0.035 + (gridX + gridY) * 0.008) * activity;
    gl_FragColor = vec4(color, alpha);
  }
`;

export default function AmbientWave() {
  const meshRef = useRef<THREE.Mesh>(null);
  const progress = useCinematicProgress();
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uProgress: { value: 0 } }), []);

  useFrame((state) => {
    const material = meshRef.current?.material as THREE.ShaderMaterial | undefined;
    if (!material) return;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uProgress.value = progress;
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -4.5]}>
      <planeGeometry args={[20, 12]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
