import React, { useContext, useState, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { AppContext, VariantType } from '../../App';
import GallerySword from './GallerySword';

// The Drifting Cinematic Camera
function CinematicCamera({ mouseHovered }: { mouseHovered: boolean }) {
  const { camera } = useThree();
  
  useFrame((state) => {
    // Orbital drift
    const t = state.clock.getElapsedTime();
    const radius = 10;
    
    // Base position
    const baseX = Math.sin(t * 0.05) * 3;
    const baseZ = Math.cos(t * 0.05) * radius;
    const baseY = Math.sin(t * 0.1) * 2;

    // Mouse parallax
    const mouseX = (state.pointer.x * 2);
    const mouseY = (state.pointer.y * 2);

    // Target positions
    const targetX = baseX + mouseX;
    const targetY = baseY + mouseY;
    const targetZ = baseZ;

    // Smoothly interpolate camera position
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.02);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.02);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.02);

    // If hovered, slightly zoom in
    const targetFov = mouseHovered ? 25 : 30;
    // @ts-ignore - fov exists on PerspectiveCamera
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.05);
    camera.updateProjectionMatrix();

    camera.lookAt(0, 0, 0);
  });
  return null;
}

// The Glass Containment Chamber
function ContainmentChamber({ variant, mouseHovered }: { variant: VariantType, mouseHovered: boolean }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const cylinderRef = useRef<THREE.Mesh>(null);

  const getVariantColors = (v: VariantType) => {
    switch (v) {
      case 'water': return { color: new THREE.Color(0x00e5ff), fog: 0x050f19 };
      case 'lightning': return { color: new THREE.Color(0xb100ff), fog: 0x0f0519 };
      case 'blood': 
      default: return { color: new THREE.Color(0xff0000), fog: 0x1e0505 };
    }
  };
  
  const { color } = getVariantColors(variant);

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 0.5) * 4;
      ringRef.current.rotation.x = Math.PI / 2;
      
      // Calculate target color without mutating the material color directly in a feedback loop
      const targetColor = color.clone();
      const baseIntensity = mouseHovered ? 3.0 : 1.5;
      const pulse = baseIntensity + Math.sin(state.clock.getElapsedTime() * 10) * 0.5;
      targetColor.multiplyScalar(pulse);
      
      (ringRef.current.material as THREE.MeshBasicMaterial).color.lerp(targetColor, 0.1); 
    }
    if (ring2Ref.current) {
      ring2Ref.current.position.y = Math.cos(state.clock.getElapsedTime() * 0.3) * 3;
      ring2Ref.current.rotation.x = Math.PI / 2;
      (ring2Ref.current.material as THREE.MeshBasicMaterial).color.lerp(color, 0.05);
    }
  });

  return (
    <group>
      {/* Thick Glass Cylinder */}
      <mesh ref={cylinderRef}>
        <cylinderGeometry args={[2, 2, 12, 64]} />
        <meshPhysicalMaterial 
          color="#ffffff"
          transparent={true}
          opacity={0.15}
          roughness={0.05}
          metalness={0.5}
          side={THREE.DoubleSide}
          clearcoat={1.0}
          depthWrite={false}
        />
      </mesh>

      {/* Internal Scanning Rings */}
      <mesh ref={ringRef}>
        <torusGeometry args={[1.9, 0.02, 16, 100]} />
        <meshBasicMaterial toneMapped={false} />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1.8, 0.01, 16, 100]} />
        <meshBasicMaterial toneMapped={false} />
      </mesh>

      {/* Chamber Base and Cap */}
      <mesh position={[0, -6, 0]}>
        <cylinderGeometry args={[2.5, 3, 1, 32]} />
        <meshStandardMaterial color="#111" metalness={0.9} roughness={0.4} />
      </mesh>
      <mesh position={[0, 6, 0]}>
        <cylinderGeometry args={[2.5, 3, 1, 32]} />
        <meshStandardMaterial color="#111" metalness={0.9} roughness={0.4} />
      </mesh>
      
      {/* Dynamic Environment Lighting inside */}
      <pointLight position={[0, 4, 0]} intensity={mouseHovered ? 10 : 3} color={color} distance={15} />
      <pointLight position={[0, -4, 0]} intensity={mouseHovered ? 10 : 3} color={color} distance={15} />
      
      {/* Ambient particles (dust/sparks) */}
      <Sparkles count={100} scale={4} size={2} speed={0.4} color={color} />
      {mouseHovered && <Sparkles count={50} scale={3} size={4} speed={2} color={color} />}
    </group>
  );
}

// Scene setup
function GalleryScene({ variant, mouseHovered }: { variant: VariantType, mouseHovered: boolean }) {
  const getVariantFog = (v: VariantType) => {
    switch (v) {
      case 'water': return '#050f19';
      case 'lightning': return '#0f0519';
      case 'blood': 
      default: return '#1e0505';
    }
  };

  return (
    <>
      <color attach="background" args={[getVariantFog(variant)]} />
      <fog attach="fog" args={[getVariantFog(variant), 5, 25]} />
      
      <CinematicCamera mouseHovered={mouseHovered} />
      
      {/* Environmental Lighting */}
      <ambientLight intensity={0.1} />
      <Environment preset="night" background={false} />
      
      <ContainmentChamber variant={variant} mouseHovered={mouseHovered} />
      <GallerySword variant={variant} mouseHovered={mouseHovered} />

      <EffectComposer multisampling={4}>
        <Bloom 
          mipmapBlur 
          luminanceThreshold={1.0} 
          luminanceSmoothing={0.5} 
          intensity={1.0} 
        />
        <Noise opacity={0.03} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </>
  );
}

export default function Gallery() {
  const { activeVariant } = useContext(AppContext);
  const [mouseHovered, setMouseHovered] = useState(false);

  return (
    <div 
      className={`gallery-chamber-container variant-${activeVariant}`}
      onMouseEnter={() => setMouseHovered(true)}
      onMouseLeave={() => setMouseHovered(false)}
      style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', backgroundColor: '#050505' }}
    >
      {/* 3D Canvas */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <Canvas gl={{ antialias: false }}>
          <React.Suspense fallback={null}>
            <GalleryScene variant={activeVariant} mouseHovered={mouseHovered} />
          </React.Suspense>
        </Canvas>
      </div>

      {/* Cinematic UI Overlays */}
      <div className="gallery-ui-overlay">
        
        {/* Top Left: Warning Status */}
        <div className="gallery-ui-top-left">
          <div className="warning-text">WARNING: CLASS 5 ANOMALY</div>
          <div className="status-bars">
            <div className="bar active"></div>
            <div className="bar active"></div>
            <div className="bar active"></div>
            <div className="bar"></div>
          </div>
          <div className="containment-status">CONTAINMENT: STABLE</div>
        </div>
        
        {/* Top Right: Subject Info */}
        <div className="gallery-ui-top-right">
          <div className="subject-id">SUBJECT: R-O-B</div>
          <div className="subject-name">RIVERS OF BLOOD</div>
          <div className="subject-class">CURSED BLADE</div>
        </div>

        {/* Center Target Lines */}
        <div className="gallery-ui-center-target">
          <div className="target-corner top-left"></div>
          <div className="target-corner top-right"></div>
          <div className="target-corner bottom-left"></div>
          <div className="target-corner bottom-right"></div>
        </div>

        {/* Bottom Left: Diagnostics */}
        <div className="gallery-ui-bottom-left">
          <div className="diagnostic-line">ENERGY OUTPUT: {mouseHovered ? 'CRITICAL' : 'NOMINAL'}</div>
          <div className="diagnostic-line">RESONANCE: {activeVariant.toUpperCase()}</div>
          <div className="diagnostic-line">SEAL INTEGRITY: 94.2%</div>
        </div>

        {/* Bottom Right: Interactions */}
        <div className="gallery-ui-bottom-right">
          {/* Removed interaction hint as requested */}
        </div>

        {/* Scanning Line overlay */}
        <div className="scan-line-overlay"></div>
      </div>
    </div>
  );
}
