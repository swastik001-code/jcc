import { Canvas } from '@react-three/fiber';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { prefersReducedMotion } from '../utils/performance';
import { getQualityTier } from '../utils/performance';
import ParticleBackground from './Particles';
import Effects from './Effects';
import AmbientWave from './AmbientWave';

export default function Scene() {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const reducedMotion = prefersReducedMotion();
  const quality = getQualityTier();
  const maxDpr = quality === 'high' ? 1.75 : quality === 'medium' ? 1.35 : 1;
  return (
    <div className="canvas-container" aria-hidden="true">
      <Canvas dpr={[1, isMobile ? Math.min(1.25, maxDpr) : maxDpr]} frameloop={reducedMotion ? 'demand' : 'always'} camera={{ position: [0, 0, 7], fov: 52, near: 0.1, far: 30 }} gl={{ antialias: !isMobile && quality === 'high', alpha: true, powerPreference: 'high-performance' }}>
        <color attach="background" args={['#05070A']} />
        <AmbientWave />
        <ParticleBackground isMobile={isMobile} quality={quality} />
        {!reducedMotion && <Effects isMobile={isMobile} quality={quality} />}
      </Canvas>
    </div>
  );
}
