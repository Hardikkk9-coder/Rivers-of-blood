import { motion, AnimatePresence } from 'framer-motion';
import { useContext } from 'react';
import { AppContext } from '../../App';

const VARIANT_COLORS = {
  blood: '#ff2200',
  water: '#00e5ff',
  lightning: '#b100ff'
};

const VARIANT_DATA = {
  blood: {
    line1: 'RIVERS',
    line2: 'OF BLOOD',
    desc: 'A legendary cursed katana forged in the deep abysses of the shadow realm. It demands a constant sacrifice of vitality, rewarding its wielder with unparalleled supernatural speed and crimson flames.'
  },
  water: {
    line1: 'TSUNAMI',
    line2: 'OF WATER',
    desc: 'Forged in the crushing pressure of the abyssal depths. It flows like the ocean itself, washing away enemies with immense aquatic force and defensive magic.'
  },
  lightning: {
    line1: 'STORM',
    line2: 'OF LIGHTNING',
    desc: 'Charged with unstable celestial energy. It releases erratic electrical arcs that tear through reality, overwhelming foes with raw kinetic power.'
  }
};

export default function LeftTitleBlock() {
  const { activeVariant } = useContext(AppContext);
  const themeColor = VARIANT_COLORS[activeVariant] || '#ff2200';
  const data = VARIANT_DATA[activeVariant];

  return (
    <div style={{
      position: 'absolute',
      top: '50%',
      left: '4rem',
      transform: 'translateY(-50%)',
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
      zIndex: 20,
      maxWidth: '600px'
    }}>
      
      {/* Top small text */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5, duration: 1 }}
        style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}
      >
        <div style={{ width: '40px', height: '1px', background: themeColor, transition: 'background 0.3s ease' }} />
        <span style={{ color: themeColor, fontSize: '0.7rem', letterSpacing: '0.3em', transition: 'color 0.3s ease' }}>CURSED ARTIFACT</span>
      </motion.div>

      {/* Main Title and Description Wrapped in AnimatePresence for crossfading */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeVariant}
          initial={{ opacity: 0, filter: 'blur(10px)', x: -20 }}
          animate={{ opacity: 1, filter: 'blur(0px)', x: 0 }}
          exit={{ opacity: 0, filter: 'blur(10px)', x: 20 }}
          transition={{ duration: 0.5 }}
        >
          {/* Main Title */}
          <h2 style={{ 
            margin: 0, 
            fontSize: '4rem', 
            lineHeight: '1.1',
            fontFamily: 'Cinzel, serif',
            color: '#fff',
            textShadow: `0 0 20px ${themeColor}40`,
            transition: 'text-shadow 0.3s ease',
            whiteSpace: 'nowrap'
          }}>
            {data.line1}<br/>
            <span style={{ color: themeColor, transition: 'color 0.3s ease' }}>{data.line2}</span>
          </h2>

          {/* Description */}
          <p style={{
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: '0.9rem',
            lineHeight: '1.6',
            letterSpacing: '0.05em',
            marginTop: '2rem',
            marginBottom: 0,
            borderLeft: `1px solid ${themeColor}40`,
            paddingLeft: '1.5rem',
            transition: 'border-color 0.3s ease',
            maxWidth: '400px'
          }}>
            {data.desc}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
