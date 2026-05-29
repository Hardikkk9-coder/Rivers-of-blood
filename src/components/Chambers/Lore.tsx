import { useRef } from 'react';
import { useScroll } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { LoreBackground } from '../LoreBackground';
import { LoreContent } from '../LoreContent';
import { PostProcessing } from '../PostProcessing';

export default function Lore() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: containerRef });

  return (
    <div 
      className="lore-page-wrapper" 
      ref={containerRef}
    >
      <div className="lore-canvas-container">
        <Canvas gl={{ antialias: false, powerPreference: "high-performance" }} dpr={[1, 2]}>
          <LoreBackground scrollProgress={scrollYProgress} />
          <PostProcessing scrollProgress={scrollYProgress} />
        </Canvas>
      </div>
      <div className="lore-ui-layer">
        <LoreContent scrollProgress={scrollYProgress} />
      </div>
    </div>
  );
}
