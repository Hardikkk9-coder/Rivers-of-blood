import { useContext, useState } from 'react';
import { AppContext, ChamberType } from '../../App';
import { motion, AnimatePresence } from 'framer-motion';

const CHAMBERS: ChamberType[] = ['overview', 'seeker', 'abilities', 'lore', 'gallery'];

const VARIANT_COLORS = {
  blood: '#ff2200',
  water: '#00e5ff',
  lightning: '#b100ff'
};

export default function Header() {
  const { appState, setAppState, setTargetChamber, activeVariant } = useContext(AppContext);
  const [isFlashing, setIsFlashing] = useState(false);
  const themeColor = VARIANT_COLORS[activeVariant] || '#ff2200';

  const handleNavigate = (e: React.MouseEvent, target: ChamberType) => {
    e.preventDefault();
    if (appState === target) return;

    // Trigger universal dimensional shift
    setTargetChamber(target);
    setIsFlashing(true);

    // Full screen blood flash transition
    setTimeout(() => {
      setAppState(target);
    }, 1000);

    setTimeout(() => {
      setIsFlashing(false);
      setTargetChamber(null);
    }, 2000);
  };

  return (
    <>
      {/* Universal Transition Flash */}
      <AnimatePresence>
        {isFlashing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            style={{
              position: 'fixed',
              inset: 0,
              background: themeColor,
              zIndex: 99999,
              pointerEvents: 'none',
              mixBlendMode: 'screen'
            }}
          />
        )}
      </AnimatePresence>

      <header style={{
        position: 'absolute',
        top: 0, left: 0, right: 0,
        padding: '2rem 4rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 50,
        pointerEvents: 'none'
      }}>
        {appState !== 'gallery' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', pointerEvents: 'auto', cursor: 'pointer' }}>
            <img src="/vite.svg" alt="Logo" style={{ width: '32px', height: '32px', filter: 'brightness(0) saturate(100%) invert(20%) sepia(99%) saturate(7404%) hue-rotate(357deg) brightness(96%) contrast(114%)' }} />
            <h1 style={{ fontSize: '1.2rem', letterSpacing: '0.2em', margin: 0, color: '#fff' }}>RIVERS OF BLOOD</h1>
          </div>
        ) : (
          <div style={{ width: '200px' }}></div> /* Placeholder to keep nav centered */
        )}


        <nav style={{ display: 'flex', gap: '3rem', pointerEvents: 'auto' }}>
          {CHAMBERS.map((item) => (
            <a 
              key={item} 
              href="#" 
              onClick={(e) => handleNavigate(e, item)}
              style={{
                color: appState === item ? themeColor : 'rgba(255,255,255,0.6)',
                textDecoration: 'none',
                fontSize: '0.8rem',
                letterSpacing: '0.15em',
                transition: 'color 0.3s ease, border-color 0.3s ease',
                borderBottom: appState === item ? `1px solid ${themeColor}` : 'none',
                paddingBottom: '4px',
                textTransform: 'uppercase'
              }}
            >
              {item}
            </a>
          ))}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', pointerEvents: 'auto' }}>
          {/* Menu and Volume removed */}
        </div>
      </header>
    </>
  );
}
