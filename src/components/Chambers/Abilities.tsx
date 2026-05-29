import { useState, useRef, useEffect, useContext, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Noise, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';
import { AppContext, VariantType } from '../../App';
import GallerySword from './GallerySword';
import { Sparkles, Environment } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';

// Abilities Data
const ABILITIES = {
  blood: [
    { id: 1, name: "BLOOD ARC", desc: "Unleash a wide crimson slash that tears through enemies, leaving a trail of bloodflame." },
    { id: 2, name: "CORRUPTION SURGE", desc: "Release a wave of corruptive energy that infects the ground, draining life from all it touches." },
    { id: 3, name: "SOUL CLEAVE", desc: "A devastating technique that severs the soul, ignoring all defenses." }
  ],
  water: [
    { id: 1, name: "ABYSSAL WAVE", desc: "A massive water slash flows across the chamber, cutting with oceanic pressure." },
    { id: 2, name: "OCEAN VEIL", desc: "A rotating water shield forms around the sword, deflecting incoming magic." },
    { id: 3, name: "TSUNAMI DESCENT", desc: "A giant wave-like energy surge crashes through the chamber." }
  ],
  lightning: [
    { id: 1, name: "THUNDER STRIKE", desc: "Lightning crashes downward onto the sword, exploding outward." },
    { id: 2, name: "STATIC RUPTURE", desc: "Purple electrical fractures spread across reality itself, tearing the air." },
    { id: 3, name: "STORM ASCENSION", desc: "Massive lightning storms erupt around the blade, overloading the chamber." }
  ]
};

// 3D Ritual Chamber Environment
function RitualChamber({ variant }: { variant: VariantType }) {
  const targetTheme = useMemo(() => {
    switch(variant) {
      case 'water': return { color: new THREE.Color(0x00e5ff), fog: new THREE.Color('#02050a') };
      case 'lightning': return { color: new THREE.Color(0xb100ff), fog: new THREE.Color('#05020a') };
      default: return { color: new THREE.Color(0xff2200), fog: new THREE.Color('#0a0202') };
    }
  }, [variant]);

  const pedestalRef = useRef<THREE.Group>(null);
  const ceilingRef = useRef<THREE.Group>(null);
  
  // Refs for color lerping
  const fogRef = useRef<THREE.FogExp2>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const ring1Ref = useRef<THREE.MeshBasicMaterial>(null);
  const ring2Ref = useRef<THREE.MeshBasicMaterial>(null);
  const banner1Ref = useRef<THREE.MeshBasicMaterial>(null);
  const banner2Ref = useRef<THREE.MeshBasicMaterial>(null);

  // Mutable current colors
  const currentColor = useRef(targetTheme.color.clone());
  const currentFog = useRef(targetTheme.fog.clone());

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (pedestalRef.current) pedestalRef.current.rotation.y = t * 0.1;
    if (ceilingRef.current) ceilingRef.current.rotation.y = -t * 0.05;

    // Smoothly lerp the environment colors towards the target theme
    currentColor.current.lerp(targetTheme.color, delta * 2.0);
    currentFog.current.lerp(targetTheme.fog, delta * 2.0);

    if (fogRef.current) fogRef.current.color.copy(currentFog.current);
    if (lightRef.current) lightRef.current.color.copy(currentColor.current);
    if (ring1Ref.current) ring1Ref.current.color.copy(currentColor.current);
    if (ring2Ref.current) ring2Ref.current.color.copy(currentColor.current);
    if (banner1Ref.current) banner1Ref.current.color.copy(currentColor.current);
    if (banner2Ref.current) banner2Ref.current.color.copy(currentColor.current);
  });

  return (
    <group>
      <fogExp2 ref={fogRef} attach="fog" color={currentFog.current} density={0.03} />
      
      {/* Floor Pedestal */}
      <group ref={pedestalRef} position={[0, -5.5, 0]}>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[5, 5.5, 0.5, 64]} />
          <meshStandardMaterial color="#111" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[4, 4.5, 0.5, 64]} />
          <meshStandardMaterial color="#0a0a0a" metalness={1} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.76, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.5, 3.8, 64]} />
          <meshBasicMaterial ref={ring1Ref} color={currentColor.current} side={THREE.DoubleSide} transparent opacity={0.8} />
        </mesh>
      </group>

      {/* Ceiling Projector */}
      <group ref={ceilingRef} position={[0, 8, 0]}>
        <mesh>
          <cylinderGeometry args={[6, 5, 1, 64]} />
          <meshStandardMaterial color="#111" metalness={0.9} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.51, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1, 4, 64]} />
          <meshBasicMaterial ref={ring2Ref} color={currentColor.current} side={THREE.DoubleSide} transparent opacity={0.5} />
        </mesh>
        <pointLight ref={lightRef} color={currentColor.current} intensity={5} distance={20} position={[0, -1, 0]} />
      </group>

      {/* Vertical Pillars/Banners */}
      <mesh position={[-8, 0, -10]}>
        <boxGeometry args={[2, 20, 1]} />
        <meshStandardMaterial color="#050505" metalness={0.8} roughness={0.6} />
        <mesh position={[0, 0, 0.51]}>
          <planeGeometry args={[1, 15]} />
          <meshBasicMaterial ref={banner1Ref} color={currentColor.current} transparent opacity={0.1} />
        </mesh>
      </mesh>
      
      <mesh position={[8, 0, -10]}>
        <boxGeometry args={[2, 20, 1]} />
        <meshStandardMaterial color="#050505" metalness={0.8} roughness={0.6} />
        <mesh position={[0, 0, 0.51]}>
          <planeGeometry args={[1, 15]} />
          <meshBasicMaterial ref={banner2Ref} color={currentColor.current} transparent opacity={0.1} />
        </mesh>
      </mesh>

      <GallerySword variant={variant} mouseHovered={false} />
      
      {/* Note: Sparkles internally lerps its own color if passed smoothly, but giving it the exact target color ensures it reaches it */}
      <Sparkles 
        count={variant === 'lightning' ? 200 : 100} 
        scale={10} 
        size={variant === 'water' ? 4 : 2} 
        speed={variant === 'lightning' ? 2 : 0.5} 
        color={targetTheme.color} 
      />

      <ambientLight intensity={0.2} />
      <Environment preset="night" />
    </group>
  );
}

// Cinematic Camera & PostProcessing handler
function CinematicEffects({ triggerAnim }: { triggerAnim: number }) {
  const { camera } = useThree();
  
  // Animation state
  const animTime = useRef(0);
  
  useEffect(() => {
    if (triggerAnim > 0) {
      animTime.current = 1.0; // trigger burst
    }
  }, [triggerAnim]);

  useFrame((state, delta) => {
    // Camera orbit
    const t = state.clock.getElapsedTime();
    const radius = 15;
    
    // Parallax from mouse
    const mx = state.pointer.x * 2;
    const my = state.pointer.y * 2;
    
    // Base position with slight drift
    const targetX = Math.sin(t * 0.1) * radius + mx;
    const targetZ = Math.cos(t * 0.1) * radius;
    const targetY = my;

    camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.05);
    
    // Camera shake effect if animTime > 0
    if (animTime.current > 0) {
      const shakeAmount = animTime.current * 0.5;
      camera.position.x += (Math.random() - 0.5) * shakeAmount;
      camera.position.y += (Math.random() - 0.5) * shakeAmount;
      camera.lookAt((Math.random() - 0.5) * shakeAmount, 0, (Math.random() - 0.5) * shakeAmount);
      animTime.current = Math.max(0, animTime.current - delta * 2.0); // fade out over 0.5s
    } else {
      camera.lookAt(0, 0, 0);
    }
  });

  // Calculate dynamic bloom intensity
  const baseIntensity = 1.5;
  const burstIntensity = animTime.current * 5.0;

  return (
    <EffectComposer multisampling={4}>
      <Bloom 
        intensity={baseIntensity + burstIntensity} 
        luminanceThreshold={0.2} 
        mipmapBlur 
      />
      <ChromaticAberration 
        // @ts-ignore offset requires vector2
        offset={new THREE.Vector2(animTime.current * 0.02, animTime.current * 0.02)} 
        radialModulation={false}
        modulationOffset={0}
      />
      <Noise opacity={0.04} />
      <Vignette eskil={false} offset={0.1} darkness={1.1} />
    </EffectComposer>
  );
}

function AbilityIcon({ variant, idx }: { variant: VariantType, idx: number }) {
  if (variant === 'blood') {
    if (idx === 0) return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 20C9 14 15 10 20 4" strokeLinecap="round" />
        <path d="M8 20C12 16 16 13 20 8" strokeLinecap="round" opacity="0.5" />
      </svg>
    );
    if (idx === 1) return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="6" strokeDasharray="3 3" />
        <path d="M12 2V4M12 20V22M2 12H4M20 12H22" strokeLinecap="round" />
        <path d="M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M4.93 19.07L6.34 17.66M17.66 6.34L19.07 4.93" strokeLinecap="round" />
      </svg>
    );
    if (idx === 2) return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 3V21" strokeLinecap="round" strokeWidth="2" />
        <path d="M7 8L12 13L17 8" strokeLinecap="round" />
        <path d="M7 16L12 21L17 16" strokeLinecap="round" />
      </svg>
    );
  }
  
  if (variant === 'water') {
    if (idx === 0) return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M2 12C6 12 6 8 10 8C14 8 14 12 18 12C22 12 22 8 24 8" strokeLinecap="round" />
        <path d="M0 16C4 16 4 12 8 12C12 12 12 16 16 16C20 16 20 12 22 12" strokeLinecap="round" opacity="0.5" />
      </svg>
    );
    if (idx === 1) return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeDasharray="4 4" />
        <circle cx="12" cy="12" r="5" />
        <path d="M12 7V17M7 12H17" strokeLinecap="round" opacity="0.5" />
      </svg>
    );
    if (idx === 2) return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2V18" strokeLinecap="round" strokeWidth="2" />
        <path d="M8 14L12 18L16 14" strokeLinecap="round" strokeWidth="2" />
        <path d="M4 22H20" strokeLinecap="round" />
        <path d="M8 22V20M16 22V20" strokeLinecap="round" opacity="0.5" />
      </svg>
    );
  }

  if (variant === 'lightning') {
    if (idx === 0) return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" strokeLinejoin="round" />
      </svg>
    );
    if (idx === 1) return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M2 12L7 9L12 15L17 7L22 12" strokeLinejoin="round" />
        <path d="M7 17L10 14M14 10L17 13" strokeLinecap="round" opacity="0.5" />
        <path d="M12 4V2M12 22V20" strokeLinecap="round" opacity="0.5" />
      </svg>
    );
    if (idx === 2) return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 22V6" strokeLinecap="round" strokeWidth="2" />
        <path d="M8 10L12 6L16 10" strokeLinecap="round" strokeWidth="2" />
        <circle cx="12" cy="12" r="8" strokeDasharray="2 4" />
        <path d="M12 2V4" strokeLinecap="round" />
      </svg>
    );
  }
  
  return null;
}

export default function Abilities() {
  const { activeVariant, setActiveVariant } = useContext(AppContext);
  const [activeAbilityId, setActiveAbilityId] = useState<number | null>(null);
  const [triggerAnim, setTriggerAnim] = useState<number>(0);

  const currentAbilities = ABILITIES[activeVariant];

  const handleAbilityClick = (id: number) => {
    setActiveAbilityId(id);
    setTriggerAnim(Date.now()); // Trigger the 3D cinematic burst
  };

  const getVariantName = (v: VariantType) => {
    if (v === 'blood') return 'Rivers of Blood';
    if (v === 'water') return 'Tsunami of Water';
    if (v === 'lightning') return 'Storm of Lightning';
    return '';
  };

  return (
    <div className={`abilities-wrapper theme-${activeVariant}`}>
      <div className="abilities-canvas-container">
        <Canvas camera={{ position: [0, 0, 15], fov: 45 }}>
          <color attach="background" args={['#000']} />
          <RitualChamber variant={activeVariant} />
          <CinematicEffects triggerAnim={triggerAnim} />
        </Canvas>
      </div>

      <div className="abilities-ui-layer">
        
        {/* Left Panel */}
        <div className="abilities-left-panel">
          <div>
            <div className="abilities-title">ABILITIES CHAMBER</div>
            <div className="abilities-subtitle">AWAKEN THE FORBIDDEN POWERS</div>
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <div className="section-label">SELECT VARIANT</div>
            {(['blood', 'water', 'lightning'] as VariantType[]).map((v) => (
              <div 
                key={v}
                className={`variant-btn ${activeVariant === v ? 'active' : ''}`}
                onClick={() => { setActiveVariant(v); setActiveAbilityId(null); }}
              >
                <div className="variant-icon-wrap">
                  {/* Basic geometric icon placeholder */}
                  {v === 'blood' && <div style={{width: 20, height: 20, border: '2px solid #ff2200', transform: 'rotate(45deg)'}}></div>}
                  {v === 'water' && <div style={{width: 20, height: 20, borderRadius: '50%', border: '2px solid #00e5ff'}}></div>}
                  {v === 'lightning' && <div style={{width: 20, height: 20, borderLeft: '2px solid #b100ff', borderBottom: '2px solid #b100ff', transform: 'skew(-20deg)'}}></div>}
                </div>
                <div className="variant-btn-text">
                  <div className="variant-name">{getVariantName(v).toUpperCase()}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '30px', minHeight: '150px' }}>
            <div className="section-label">VARIANT OVERVIEW</div>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeVariant}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="variant-name" style={{ color: 'var(--variant-color)' }}>{getVariantName(activeVariant).toUpperCase()}</div>
                <div className="ability-desc" style={{ marginTop: '10px' }}>
                  {activeVariant === 'blood' && 'A blade bathed in the lifeforce of the fallen. Its strikes inflict bleeding that corrupts body and soul alike.'}
                  {activeVariant === 'water' && 'Forged in the abyssal depths, this variant flows like the ocean, crushing foes with immense aquatic pressure.'}
                  {activeVariant === 'lightning' && 'Charged with unstable celestial energy, it releases erratic electrical arcs that tear through reality.'}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div style={{ marginTop: 'auto', marginBottom: '20px' }}>
            <div className="section-label">CHAMBER STATUS</div>
            <div style={{ color: 'var(--variant-color)', fontWeight: 'bold', letterSpacing: '0.2em' }}>STABLE</div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="abilities-right-panel">
          <div className="section-label" style={{ textAlign: 'left' }}>ABILITIES</div>
          <AnimatePresence mode="wait">
            <motion.div
              key={`abilities-${activeVariant}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}
            >
              {currentAbilities.map((ability, idx) => (
                <div 
                  key={ability.id} 
                  className={`ability-item ${activeAbilityId === ability.id ? 'active' : ''}`}
                  onClick={() => handleAbilityClick(ability.id)}
                >
                  <div className="ability-icon-wrap">
                    <AbilityIcon variant={activeVariant} idx={idx} />
                  </div>
                  <div className="ability-text-wrap">
                    <div className="ability-num">0{ability.id}</div>
                    <div className="ability-name">{ability.name}</div>
                    <div className="ability-desc">{ability.desc}</div>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Center */}
        <div className="abilities-center-bottom">
          <div className="section-label" style={{ color: 'var(--variant-color)', letterSpacing: '0.4em' }}>EXPLORE. MASTER. BECOME LEGEND.</div>
        </div>

      </div>
    </div>
  );
}
