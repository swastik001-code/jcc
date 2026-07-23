import { useRef, useMemo, useCallback, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useCinematicProgress } from '../animations/scrollStore';
import { prefersReducedMotion, type QualityTier } from '../utils/performance';
import { generateFormationPoints, loadMarkFormationPoints } from './utils/generateFormationPoints';

interface ParticleBackgroundProps {
  isMobile: boolean;
  quality: QualityTier;
}

// Custom shader for premium particles
const vertexShader = `
  attribute float aSize;
  attribute float aOpacity;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute vec3 aTargetPosition;

  varying float vOpacity;
  varying vec3 vColor;

  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uMouseInfluence;
  uniform float uStoryProgress;
  uniform float uMorph;

  void main() {
    vOpacity = aOpacity * 0.88;
    vColor = aColor;

    vec3 pos = position;

    // Organic floating motion - multiple sine waves for natural feel
    float technology = smoothstep(0.32, 0.68, uStoryProgress) * (1.0 - smoothstep(0.72, 0.9, uStoryProgress));
    float calm = smoothstep(0.84, 1.0, uStoryProgress);
    float t = uTime * (0.15 + technology * 0.2);
    float flow = 0.08 + technology * 0.16 - calm * 0.035;
    float ambientMotion = 1.0 - uMorph;
    pos.x += sin(t + aPhase * 6.2831) * flow * ambientMotion;
    pos.y += cos(t * 0.8 + aPhase * 4.7124) * flow * 0.75 * ambientMotion;
    pos.z += sin(t * 0.6 + aPhase * 3.1416) * flow * 0.5 * ambientMotion;
    pos.xy *= 1.0 - (1.0 - smoothstep(0.0, 0.2, uStoryProgress)) * 0.08;
    pos = mix(pos, aTargetPosition, uMorph);

    // Mouse interaction - subtle repulsion
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vec2 screenPos = mvPos.xy / mvPos.w;
    float dist = distance(screenPos, uMouse * 0.5);
    float influence = smoothstep(0.8, 0.0, dist) * uMouseInfluence * ambientMotion;
    pos.xy += normalize(pos.xy - uMouse * 2.0 + 0.001) * influence * 0.15;

    // Subtle breathing scale
    float breathe = 1.0 + sin(t * 2.0 + aPhase * 6.2831) * 0.15;

    vec4 modelViewPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * modelViewPosition;
    gl_PointSize = aSize * breathe * (300.0 / -modelViewPosition.z);
  }
`;

const fragmentShader = `
  varying float vOpacity;
  varying vec3 vColor;

  void main() {
    // Soft circular particle with glow
    float dist = distance(gl_PointCoord, vec2(0.5));
    if (dist > 0.5) discard;

    // Soft edge falloff
    float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
    alpha = pow(alpha, 1.5);

    // Inner glow
    float glow = exp(-dist * 4.0) * 0.5;
    vec3 finalColor = vColor * 0.92 + glow * 0.24;

    gl_FragColor = vec4(finalColor, alpha * vOpacity);
  }
`;

export default function ParticleBackground({ isMobile, quality }: ParticleBackgroundProps) {
  const meshRef = useRef<THREE.Points>(null);
  const mouseRef = useRef(new THREE.Vector2(0, 0));
  const targetMouseRef = useRef(new THREE.Vector2(0, 0));
  const storyProgress = useCinematicProgress();
  const reducedMotion = prefersReducedMotion();

  const PARTICLE_COUNT = isMobile ? 600 : quality === 'high' ? 2500 : quality === 'medium' ? 1600 : 1000;
  const DEPTH_RANGE = 8;
  const SPREAD_X = isMobile ? 6 : 10;
  const SPREAD_Y = isMobile ? 4 : 6;

  const formationPoints = useMemo(() => generateFormationPoints(PARTICLE_COUNT), [PARTICLE_COUNT]);

  // Color palette: neon cyan and blue technology colors
  const COLORS = useMemo(() => [
    new THREE.Color('#66E8FF'),
    new THREE.Color('#4A90FF'),
    new THREE.Color('#3B82F6'),
    new THREE.Color('#22D3EE'),
    new THREE.Color('#818CF8'),
    new THREE.Color('#38BDF8'),
  ], []);

  // Build geometry imperatively to satisfy R3F v9 typing
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();

    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const opacities = new Float32Array(PARTICLE_COUNT);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const phases = new Float32Array(PARTICLE_COUNT);
    const targetPositions = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      // eslint-disable-next-line react-hooks/purity
      const layer = Math.random();
      const depthBias = layer < 0.3 ? 0.2 : layer < 0.7 ? 0.5 : 0.9;

      // eslint-disable-next-line react-hooks/purity
      positions[i3] = (Math.random() - 0.5) * SPREAD_X;
      // eslint-disable-next-line react-hooks/purity
      positions[i3 + 1] = (Math.random() - 0.5) * SPREAD_Y;
      positions[i3 + 2] = (depthBias - 0.5) * DEPTH_RANGE;

      // eslint-disable-next-line react-hooks/purity
      const sizeRandom = Math.random();
      if (sizeRandom < 0.7) {
        // eslint-disable-next-line react-hooks/purity
        sizes[i] = Math.random() * 1.5 + 0.5;
      } else if (sizeRandom < 0.93) {
        // eslint-disable-next-line react-hooks/purity
        sizes[i] = Math.random() * 2.5 + 1.5;
      } else {
        // eslint-disable-next-line react-hooks/purity
        sizes[i] = Math.random() * 3.5 + 3.0;
      }

      const depthFactor = 1.0 - Math.abs(positions[i3 + 2]) / (DEPTH_RANGE * 0.5);
      // eslint-disable-next-line react-hooks/purity
      opacities[i] = Math.max(0.1, depthFactor * (0.3 + Math.random() * 0.5));

      // eslint-disable-next-line react-hooks/purity
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;

      // eslint-disable-next-line react-hooks/purity
      phases[i] = Math.random();

      targetPositions[i3] = formationPoints[i3] * SPREAD_X * 0.5;
      targetPositions[i3 + 1] = formationPoints[i3 + 1] * SPREAD_Y * 0.5;
      targetPositions[i3 + 2] = formationPoints[i3 + 2];
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aOpacity', new THREE.BufferAttribute(opacities, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aTargetPosition', new THREE.BufferAttribute(targetPositions, 3));

    return geo;
  }, [PARTICLE_COUNT, SPREAD_X, SPREAD_Y, COLORS, formationPoints]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uMouseInfluence: { value: 0 },
    uStoryProgress: { value: 0 },
    uMorph: { value: 0 },
  }), []);

  useEffect(() => {
    if (reducedMotion || quality === 'low') return undefined;
    let cancelled = false;
    loadMarkFormationPoints(PARTICLE_COUNT).then((markPoints) => {
      if (cancelled || !markPoints) return;
      const attribute = geometry.getAttribute('aTargetPosition') as THREE.BufferAttribute;
      for (let index = 0; index < PARTICLE_COUNT; index += 1) {
        const i3 = index * 3;
        attribute.array[i3] = markPoints[i3] * SPREAD_X * 0.5;
        attribute.array[i3 + 1] = markPoints[i3 + 1] * SPREAD_Y * 0.5;
        attribute.array[i3 + 2] = markPoints[i3 + 2];
      }
      attribute.needsUpdate = true;
    });
    return () => {
      cancelled = true;
    };
  }, [geometry, PARTICLE_COUNT, quality, reducedMotion, SPREAD_X, SPREAD_Y]);

  const handlePointerMove = useCallback((e: MouseEvent) => {
    targetMouseRef.current.set(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
  }, []);

  useEffect(() => {
    if (isMobile) return;
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('mousemove', handlePointerMove);
  }, [handlePointerMove, isMobile]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const material = meshRef.current.material as THREE.ShaderMaterial;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uStoryProgress.value = storyProgress;

    const morphTarget = reducedMotion || quality === 'low'
      ? 0
      : smoothstep(0.82, 0.94, storyProgress);
    const morphEase = 1 - Math.exp(-delta * 8);
    material.uniforms.uMorph.value += (morphTarget - material.uniforms.uMorph.value) * morphEase;

    mouseRef.current.lerp(targetMouseRef.current, 0.05);
    material.uniforms.uMouse.value.copy(mouseRef.current);

    const targetInfluence = targetMouseRef.current.length() > 0.01 ? 1.0 : 0.0;
    material.uniforms.uMouseInfluence.value += (targetInfluence - material.uniforms.uMouseInfluence.value) * 0.03;

    meshRef.current.rotation.y = state.clock.elapsedTime * (0.008 + storyProgress * 0.006);
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.05) * 0.02;
  });

  return (
    <points ref={meshRef} geometry={geometry}>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const normalized = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return normalized * normalized * (3 - 2 * normalized);
}
