import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import type { QualityTier } from '../utils/performance';

interface EffectsProps {
  isMobile: boolean;
  quality: QualityTier;
}

export default function Effects({ isMobile, quality }: EffectsProps) {
  if (isMobile || quality === 'low') return null;

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={quality === 'high' ? 0.3 : 0.2}
        luminanceThreshold={quality === 'high' ? 0.24 : 0.32}
        luminanceSmoothing={0.9}
        mipmapBlur={quality === 'high'}
        blendFunction={BlendFunction.ADD}
      />
    </EffectComposer>
  );
}
