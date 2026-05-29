import { motion, useTransform, MotionValue } from 'framer-motion';

interface LoreContentProps {
  scrollProgress: MotionValue<number>;
}

function Chapter({ progress, range, children, keepVisible = false }: { progress: MotionValue<number>, range: number[], children: React.ReactNode, keepVisible?: boolean }) {
  const fadeOffset = 0.08;
  const inStart = Math.max(0, range[0] - fadeOffset);
  const outEnd = Math.min(1, range[1] + fadeOffset);

  const input = keepVisible 
    ? [inStart, range[0]] 
    : [inStart, range[0], range[1], outEnd];

  const opacityOutput = keepVisible ? [0, 1] : [0, 1, 1, 0];
  const yOutput = keepVisible ? [40, 0] : [40, 0, 0, -40];
  const filterOutput = keepVisible ? ["blur(20px)", "blur(0px)"] : ["blur(20px)", "blur(0px)", "blur(0px)", "blur(20px)"];

  const opacity = useTransform(progress, input, opacityOutput);
  const y = useTransform(progress, input, yOutput);
  const filter = useTransform(progress, input, filterOutput);

  return (
    <motion.div 
      className="chapter-container"
      style={{ opacity, y, filter }}
    >
      {children}
    </motion.div>
  );
}

export function LoreContent({ scrollProgress }: LoreContentProps) {
  return (
    <>
      <div className="scroll-track"></div>
      
      <div className="chapters-wrapper">
        <Chapter progress={scrollProgress} range={[0.05, 0.15]}>
          <h1 className="lore-title">RIVERS OF BLOOD</h1>
          <div className="glyph-container">
            <span className="glyph">死</span>
            <span className="glyph">血</span>
            <span className="glyph">呪</span>
          </div>
          <p className="lore-text delay-1">Forged within the silence of cursed ritual fires, the blade was never meant to serve humanity.</p>
          <p className="lore-text delay-2">The steel drank blood before it tasted battle.</p>
          <p className="lore-text delay-3">Every strike awakened something sleeping inside the metal.</p>
        </Chapter>

        <Chapter progress={scrollProgress} range={[0.25, 0.35]}>
          <h2 className="chapter-title">THE CURSE AWAKENS</h2>
          <p className="lore-text delay-1">The blade no longer obeyed its wielder.</p>
          <p className="lore-text delay-2">It whispered through silence.</p>
          <p className="lore-text delay-3">It demanded sacrifice.</p>
        </Chapter>

        <Chapter progress={scrollProgress} range={[0.45, 0.55]}>
          <h2 className="chapter-title">THE SEEKER</h2>
          <div className="silhouette-flash"></div>
          <p className="lore-text delay-1">Warriors came seeking power.</p>
          <p className="lore-text delay-2">None returned unchanged.</p>
          <p className="lore-text delay-3">The sword consumed names, memories, and souls alike.</p>
        </Chapter>

        <Chapter progress={scrollProgress} range={[0.65, 0.75]}>
          <h2 className="chapter-title crimson-glow">THE BLOOD DIMENSION</h2>
          <p className="lore-text delay-1">The blade no longer belonged to the world of men.</p>
          <p className="lore-text delay-2">It became a gateway.</p>
          <p className="lore-text delay-3">A consciousness forged through endless violence.</p>
        </Chapter>

        <Chapter progress={scrollProgress} range={[1.0, 1.0]} keepVisible>
          <p className="lore-text final-text delay-1">The sword still waits.</p>
          <p className="lore-text final-text delay-3">For the next seeker.</p>
        </Chapter>
      </div>
    </>
  );
}
