import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { MotionValue } from 'framer-motion';

interface PostProcessingProps {
  scrollProgress: MotionValue<number>;
}

export function PostProcessing({ scrollProgress: _scrollProgress }: PostProcessingProps) {
  return (
    <EffectComposer multisampling={4}>
      <Bloom 
        luminanceThreshold={0.2} 
        luminanceSmoothing={0.9} 
        intensity={1.5} 
        mipmapBlur 
      />
      <Noise opacity={0.04} />
      <Vignette eskil={false} offset={0.1} darkness={1.1} />
    </EffectComposer>
  );
}
