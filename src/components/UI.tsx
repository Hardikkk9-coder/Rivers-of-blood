import { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppContext } from '../App';

export default function UI() {
  const { appState, setAppState, setIsHoveringButton, setTargetChamber } = useContext(AppContext);
  const [showCracks, setShowCracks] = useState(false);
  const [uiDissolved, setUiDissolved] = useState(false);
  const [redFlash, setRedFlash] = useState(false);

  const handleEnterCurse = () => {
    if (appState !== 'overview') return;
    
    // Step 1: Trigger transitioning state (Sword vibrates in Experience.tsx)
    setTargetChamber('seeker');
    setAppState('transitioning');
    
    // Step 2 & 3: Blood eruption and red screen cracks
    setTimeout(() => {
      setShowCracks(true);
    }, 1500);

    // Step 4: UI dissolves completely
    setTimeout(() => {
      setUiDissolved(true);
    }, 2500);

    // Step 5 & 6 & 7: Camera zooms in (handled in 3D), then screen fills with pure red
    setTimeout(() => {
      setRedFlash(true);
    }, 4500);

    // Step 8: Transition into Seeker Realm
    setTimeout(() => {
      setAppState('seeker');
      setTargetChamber(null);
    }, 5500);
  };

  if (appState !== 'overview' && appState !== 'transitioning') return null;

  return (
    <div className="ui-overlay" style={{ pointerEvents: 'none', position: 'absolute', inset: 0, zIndex: 10 }}>
      
      {/* Red Screen Flash Crossover Overlay */}
      <AnimatePresence>
        {redFlash && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: 'easeIn' }}
            style={{
              position: 'fixed',
              inset: 0,
              background: '#ff0000',
              zIndex: 9999,
              pointerEvents: 'none'
            }}
          />
        )}
      </AnimatePresence>

      {/* Screen Cracks Overlay */}
      <AnimatePresence>
        {showCracks && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 900,
              pointerEvents: 'none',
              background: 'radial-gradient(circle, transparent 20%, rgba(255, 0, 0, 0.4) 100%)',
              boxShadow: 'inset 0 0 100px rgba(255,0,0,0.8)'
            }}
          >
             {/* We can use CSS to draw some jagged SVG lines or just intense vignette */}
             <div style={{ position: 'absolute', inset: 0, border: '5px solid rgba(255,0,0,0.5)', opacity: Math.random() > 0.5 ? 1 : 0.5, transition: 'opacity 0.1s' }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <AnimatePresence>
        {!uiDissolved && (
          <motion.section 
            exit={{ opacity: 0, filter: 'blur(20px)', scale: 1.1 }}
            transition={{ duration: 1.5 }}
            style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', paddingBottom: '15vh' }}
          >
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 3, duration: 2 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}
            >
              
              <motion.button
                onClick={handleEnterCurse}
                onHoverStart={() => setIsHoveringButton(true)}
                onHoverEnd={() => setIsHoveringButton(false)}
                className={`forbidden-btn ${appState === 'transitioning' ? 'vibrating' : ''}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{
                  pointerEvents: 'auto'
                }}
              >
                {appState === 'transitioning' ? 'CONSUMING...' : 'ENTER THE CURSE'}
                <div 
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(255,34,0,0.1)',
                    filter: 'blur(10px)',
                    zIndex: -1
                  }}
                />
              </motion.button>

            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
