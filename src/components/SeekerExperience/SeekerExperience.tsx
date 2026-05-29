import { useState, useContext } from 'react';
import NeonSamurai from './NeonSamurai';
import RGBButton from './RGBButton';
import VariantSelection from './VariantSelection';
import LeftTitleBlock from './LeftTitleBlock';
import { motion, AnimatePresence } from 'framer-motion';
import { AppContext, VariantType } from '../../App';

export type RGBStage = 'idle' | 'corruption' | 'fragmentation' | 'surge' | 'rgb';

const GLYPHS = ['侍', '魂', '力', '闇', '血', '雷', '水', '神', '死', '鬼'];

export default function SeekerExperience() {
  const { activeVariant, setActiveVariant } = useContext(AppContext);
  const [rgbStage, setRgbStage] = useState<RGBStage>('idle');

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionColor, setTransitionColor] = useState('#050505');

  const handleVariantSelect = (variant: VariantType) => {
    if (variant === activeVariant || isTransitioning) return;

    let color = '#050505';
    if (variant === 'blood') color = '#ff2200';
    if (variant === 'water') color = '#00e5ff';
    if (variant === 'lightning') color = '#b100ff';

    setTransitionColor(color);
    setIsTransitioning(true);

    // Wait for fade out to complete before swapping variants
    setTimeout(() => {
      setActiveVariant(variant);
      // Wait a tiny bit to ensure react re-renders the background
      setTimeout(() => {
        setIsTransitioning(false);
      }, 50);
    }, 400); 
  };

  // Multi-stage RGB sequence
  const handleRGBToggle = () => {
    if (rgbStage !== 'idle') {
      setRgbStage('idle');
      return;
    }

    setRgbStage('corruption');
    setTimeout(() => setRgbStage('fragmentation'), 1500);
    setTimeout(() => setRgbStage('surge'), 3000);
    setTimeout(() => setRgbStage('rgb'), 4500);
  };

  // Dynamic particle generation based on variant
  const renderParticles = () => {
    return Array.from({ length: 30 }).map((_, i) => {
      const isAsh = i % 3 === 0;
      
      let color = '#fff';
      let size = Math.random() * 3 + 1;
      
      if (!isAsh) {
        if (activeVariant === 'blood') { color = '#ff2200'; size = Math.random() * 4 + 2; } // Embers
        else if (activeVariant === 'water') { color = '#00e5ff'; size = Math.random() * 3 + 2; } // Droplets
        else if (activeVariant === 'lightning') { color = '#b100ff'; size = Math.random() * 2 + 1; } // Sparks
      } else {
        color = 'rgba(150, 150, 150, 0.4)'; // Ash
        size = Math.random() * 5 + 2;
      }

      if (rgbStage === 'rgb' && !isAsh) {
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ff00ff', '#00ffff', '#ffff00'];
        color = colors[Math.floor(Math.random() * colors.length)];
      }

      const isFragmenting = rgbStage === 'fragmentation';

      return (
        <motion.div
          key={i} // Removed activeVariant to prevent unmounts, allowing smooth color/trajectory transition
          initial={{
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            opacity: Math.random() * 0.5 + (isAsh ? 0.1 : 0.4)
          }}
          animate={isFragmenting ? {
            x: (Math.random() - 0.5) * window.innerWidth * 2,
            y: (Math.random() - 0.5) * window.innerHeight * 2,
            opacity: 0,
            scale: Math.random() * 5
          } : {
            y: [null, activeVariant === 'water' && !isAsh ? Math.random() * 200 + 50 : Math.random() * -200 - 50],
            x: [null, Math.random() * 150 - 75],
            opacity: [null, 0]
          }}
          transition={{
            duration: isFragmenting ? 1.5 : (Math.random() * 4 + (isAsh ? 4 : 2)),
            repeat: isFragmenting ? 0 : Infinity,
            ease: isFragmenting ? "easeOut" : "linear",
            delay: isFragmenting ? 0 : Math.random() * 2
          }}
          style={{
            position: 'absolute',
            width: size + 'px',
            height: size + (activeVariant === 'water' && !isAsh ? size * 1.5 : 0) + 'px',
            background: color,
            borderRadius: activeVariant === 'water' && !isAsh ? '50% 50% 50% 50% / 60% 60% 40% 40%' : '50%',
            zIndex: isAsh ? 0 : 2,
            pointerEvents: 'none',
            willChange: 'transform, opacity, background-color',
            boxShadow: `0 0 ${size * 2}px ${color}` // Cheap glow instead of CSS blur
          }}
        />
      );
    });
  };

  const renderGlyphs = () => {
    return GLYPHS.map((glyph, i) => (
      <motion.div
        key={`glyph-${i}`}
        initial={{
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          opacity: 0
        }}
        animate={{
          y: [null, Math.random() * -300 - 100],
          opacity: [0, 0.15, 0],
          rotate: [0, Math.random() * 90 - 45]
        }}
        transition={{
          duration: Math.random() * 10 + 10,
          repeat: Infinity,
          ease: "linear",
          delay: Math.random() * 10
        }}
        style={{
          position: 'absolute',
          fontSize: `${Math.random() * 4 + 2}rem`,
          fontFamily: 'serif',
          color: 'rgba(255, 255, 255, 0.2)',
          zIndex: 0,
          pointerEvents: 'none',
          textShadow: '0 0 10px rgba(255,255,255,0.1)'
        }}
      >
        {glyph}
      </motion.div>
    ));
  };

  return (
    <section 
      className={`seeker-container variant-${activeVariant} stage-${rgbStage}`}
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: '#050505' // Base black
      }}
    >
      <LeftTitleBlock />

      <div className="seeker-bg-layer" style={{ position: 'absolute', inset: 0, zIndex: 0 }} />
      
      {/* Variant Transition Flash */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: '#050505',
              zIndex: 9999,
              pointerEvents: 'none'
            }}
          >
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 0.15 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 0.4 }}
               style={{ position: 'absolute', inset: 0, backgroundColor: transitionColor }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Dynamic Background Fog/Smoke */}
      <motion.div 
        className="fog-layer"
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%']
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.8) 100%)`,
          zIndex: 1
        }}
      />
      
      {renderParticles()}
      {renderGlyphs()}

      {/* RGB Surge Flash Effect */}
      <AnimatePresence>
        {rgbStage === 'surge' && (
          <motion.div
            initial={{ opacity: 0, backgroundColor: '#fff' }}
            animate={{ opacity: 1, backgroundColor: ['#ff0000', '#00ff00', '#0000ff'] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 100,
              pointerEvents: 'none',
              mixBlendMode: 'overlay'
            }}
          />
        )}
      </AnimatePresence>

      {/* Background Samurai Image (now abstract art) */}
      <NeonSamurai activeVariant={activeVariant} rgbStage={rgbStage} />
      
      {/* Foreground Fog Layer (Bleeds over the samurai) */}
      <motion.div 
        className="fog-layer-foreground"
        animate={{
          backgroundPosition: ['100% 100%', '0% 0%'],
          opacity: [0.6, 0.9, 0.6]
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(ellipse at bottom, transparent 40%, rgba(5,5,5,0.9) 100%)`,
          zIndex: 5
        }}
      />

      {/* Bottom Interface Container */}
      <div style={{ 
        position: 'absolute', 
        bottom: 0, 
        left: 0, 
        width: '100%', 
        zIndex: 30,
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        paddingBottom: '2vh'
      }}>
        
        <div style={{ marginBottom: '2rem' }}>
          <RGBButton rgbStage={rgbStage} onToggle={handleRGBToggle} />
        </div>

        <VariantSelection 
          activeVariant={activeVariant} 
          onSelect={handleVariantSelect} 
        />
      </div>
    </section>
  );
}
