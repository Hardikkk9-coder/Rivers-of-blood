import { motion } from 'framer-motion';
import { RGBStage } from './SeekerExperience';
import { VariantType } from '../../App';

interface NeonSamuraiProps {
  activeVariant: VariantType;
  rgbStage: RGBStage;
}

export default function NeonSamurai({ activeVariant, rgbStage }: NeonSamuraiProps) {
  
  const getGlowColor = () => {
    if (rgbStage === 'rgb' || rgbStage === 'surge') return 'rgba(255, 255, 255, 0.8)';
    switch (activeVariant) {
      case 'blood': return 'rgba(255, 34, 0, 0.8)';
      case 'water': return 'rgba(0, 229, 255, 0.8)';
      case 'lightning': return 'rgba(177, 0, 255, 0.8)';
      default: return 'rgba(255, 34, 0, 0.8)';
    }
  };

  const getFilterStyle = () => {
    if (rgbStage === 'rgb') {
      return 'drop-shadow(0 0 30px rgba(255,255,255,1)) hue-rotate(90deg) contrast(1.5) saturate(2) url(#filter-fragmentation)';
    }
    
    // Abstract sketch base - use ONLY one procedural SVG filter for performance
    let baseFilter = `drop-shadow(0 0 30px ${getGlowColor()}) contrast(1.5) saturate(1.5) url(#filter-fragmentation)`;
    
    // Rely solely on CSS hue-rotate for variant transitions (hardware accelerated & extremely smooth)
    if (activeVariant === 'water') {
      baseFilter += ' hue-rotate(200deg)';
    } else if (activeVariant === 'lightning') {
      baseFilter += ' hue-rotate(270deg)';
    }
    
    if (rgbStage === 'corruption') baseFilter += ' blur(4px) contrast(3) saturate(0.5)';
    if (rgbStage === 'fragmentation') baseFilter += ' blur(20px)';

    return baseFilter;
  };

  const getAnimationProps = (): any => {
    if (rgbStage === 'corruption') {
      return {
        x: [-5, 5, -5, 5, 0],
        y: [-5, 5, -5, 5, 0],
        rotateZ: [-1, 1, -1, 1, 0],
        transition: { duration: 0.1, repeat: Infinity }
      };
    }
    
    if (rgbStage === 'fragmentation') {
      return {
        scale: [1, 1.05, 0.95, 1.2],
        opacity: [0.8, 0.3, 0],
        filter: 'blur(30px)',
        transition: { duration: 1.5, ease: "easeInOut" }
      };
    }

    if (rgbStage === 'surge') {
      return {
        scale: [0.95, 1.1, 1],
        opacity: [0, 0.9],
        filter: 'blur(0px)',
        transition: { duration: 1.5, ease: "easeOut" }
      };
    }

    if (rgbStage === 'rgb') {
      return {
        y: [-15, 15, -15],
        scale: [1, 1.05, 1],
        opacity: [0.7, 1, 0.7],
        transition: { duration: 3, repeat: Infinity, ease: "easeInOut" }
      };
    }

    return {
      // Slow, ghostly, smoke-like drifting
      y: activeVariant === 'water' ? [-25, 25, -25] : [-15, 15, -15],
      x: activeVariant === 'water' ? [-10, 10, -10] : [-5, 5, -5],
      rotateZ: activeVariant === 'lightning' ? [-0.5, 0.5, -0.5] : [-1, 1, -1],
      opacity: [0.6, 0.9, 0.6],
      transition: { 
        duration: activeVariant === 'water' ? 12 : (activeVariant === 'lightning' ? 6 : 10), 
        repeat: Infinity, 
        ease: "easeInOut" 
      }
    };
  };

  return (
    <div style={{ 
      position: 'absolute', 
      inset: 0,
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center',
      zIndex: 0,
      pointerEvents: 'none',
      overflow: 'hidden'
    }}>
      
      {/* Immersive Background Aura */}
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.1, 0.3, 0.1]
        }}
        transition={{
          duration: activeVariant === 'lightning' ? 4 : 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        style={{
          position: 'absolute',
          width: '120%',
          height: '120%',
          background: `radial-gradient(ellipse at center, ${getGlowColor()} 0%, transparent 50%)`,
          filter: 'blur(100px)',
          zIndex: 0,
          transition: 'background 2s ease'
        }}
      />

      {/* The Fragmented Abstract Samurai Artwork */}
      <motion.div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          height: '110%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          // Extreme masking to ensure NO boundaries exist and it fades perfectly into the pure black void
          maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 15%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0) 70%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 15%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0) 70%)',
        }}
        animate={getAnimationProps()}
      >
        <img 
          src="/fragmented_samurai.png" 
          alt="Abstract Cursed Energy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 40%',
            mixBlendMode: 'screen', // Pure black becomes fully transparent
            filter: getFilterStyle(),
            transition: 'filter 2s ease'
          }}
        />
      </motion.div>
      
      {/* RGB Mode explosive energy waves */}
      {rgbStage === 'rgb' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: [0, 0.2, 0], scale: [0.5, 2, 3] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
          style={{
            position: 'absolute',
            width: '100vw',
            height: '100vh',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '50%',
            zIndex: 2,
          }}
        />
      )}
    </div>
  );
}
