import { motion } from 'framer-motion';
import { RGBStage } from './SeekerExperience';
import { useContext } from 'react';
import { AppContext } from '../../App';

const VARIANT_COLORS = {
  blood: '#ff2200',
  water: '#00e5ff',
  lightning: '#b100ff'
};

interface RGBButtonProps {
  rgbStage: RGBStage;
  onToggle: () => void;
}

export default function RGBButton({ rgbStage, onToggle }: RGBButtonProps) {
  const { activeVariant } = useContext(AppContext);
  const themeColor = VARIANT_COLORS[activeVariant] || '#ff2200';
  
  const isRGB = rgbStage === 'rgb';
  const isTransitioning = rgbStage !== 'idle' && rgbStage !== 'rgb';

  return (
    <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      
      <motion.button
        onClick={onToggle}
        disabled={isTransitioning}
        className={`hex-btn ${isRGB ? 'rgb-mode' : ''} ${isTransitioning ? 'transitioning' : ''}`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* Hexagonal Outline using SVG */}
        <svg 
          width="300" height="70" 
          viewBox="0 0 300 70" 
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <path 
            d="M 15 5 L 285 5 L 295 35 L 285 65 L 15 65 L 5 35 Z" 
            fill="rgba(10, 5, 5, 0.6)" 
            stroke={isRGB ? 'url(#rgb-gradient)' : themeColor} 
            strokeWidth="2" 
            className="hex-path"
            style={{ transition: 'stroke 0.3s ease' }}
          />
          {/* Top Diamond */}
          <path d="M 150 0 L 155 -5 L 160 0 L 155 5 Z" fill={themeColor} transform="translate(0, 0)" className="hex-diamond" style={{ transition: 'fill 0.3s ease' }} />
        </svg>

        <div style={{ position: 'relative', zIndex: 2 }}>
          {isTransitioning ? 'AWAKENING...' : (isRGB ? 'SEAL SPIRIT' : 'UNLEASH SOUL')}
        </div>
        
        <div className="btn-glow-layer" style={{ boxShadow: isRGB ? 'none' : `inset 0 0 20px ${themeColor}40` }} />
      </motion.button>
    </div>
  );
}
