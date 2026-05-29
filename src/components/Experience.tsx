import { useRef, useContext, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, Noise, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import Sword from './Sword';
import Atmosphere from './Atmosphere';
import { AppContext } from '../App';

export default function Experience() {
  const { appState, isHoveringButton } = useContext(AppContext);
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  
  // Track transition start time for shaking and lerping
  const [transitionStartTime, setTransitionStartTime] = useState<number | null>(null);

  useEffect(() => {
    if (appState === 'transitioning') {
      setTransitionStartTime(Date.now());
    } else {
      setTransitionStartTime(null);
    }
  }, [appState]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();

    if (appState === 'transitioning' && transitionStartTime) {
      const elapsed = (Date.now() - transitionStartTime) / 1000; // in seconds
      
      // Step 1: Violent Shaking
      if (elapsed < 3) {
        const shakeIntensity = elapsed * 0.1; // Increases over time
        groupRef.current.position.x = (Math.random() - 0.5) * shakeIntensity;
        groupRef.current.position.y = (Math.random() - 0.5) * shakeIntensity;
        groupRef.current.rotation.z = (Math.random() - 0.5) * shakeIntensity;
      }

      // Step 6: Camera Dives into the blade
      if (elapsed > 2.5) {
        // Target is deep inside the red edge of the blade (approx z = -2)
        const targetPosition = new THREE.Vector3(0, 0, -2);
        camera.position.lerp(targetPosition, 2 * delta); // fast zoom
      }
    } else {
      // Idle Breathing
      groupRef.current.position.y = Math.sin(time * 0.5) * 0.05;
      groupRef.current.rotation.y = Math.sin(time * 0.2) * 0.02;
      groupRef.current.rotation.z = Math.sin(time * 0.3) * 0.01;
    }
  });

  // Calculate dynamic bloom based on hover and transition
  const getBloomIntensity = () => {
    if (appState === 'transitioning') return 5.0; // Eruption
    if (isHoveringButton) return 2.5; // Hover glow
    return 1.5; // Idle
  };

  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[10, 10, 5]} intensity={appState === 'transitioning' ? 5 : 2} color="#ff3333" />
      
      <group ref={groupRef}>
        <Sword />
      </group>
      
      <Atmosphere />

      <EffectComposer>
        <Bloom 
          intensity={getBloomIntensity()} 
          luminanceThreshold={0.2} 
          luminanceSmoothing={0.9} 
          mipmapBlur 
        />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={appState === 'transitioning' ? new THREE.Vector2(0.02, 0.02) : new THREE.Vector2(0.002, 0.002)}
          radialModulation={true}
          modulationOffset={0.5}
        />
        <Noise opacity={appState === 'transitioning' ? 0.2 : 0.05} blendFunction={BlendFunction.OVERLAY} />
        {/* Deepen darkness around edges during transition */}
        <Vignette eskil={false} offset={appState === 'transitioning' ? 0.8 : 0.5} darkness={appState === 'transitioning' ? 1.0 : 0.8} />
      </EffectComposer>
    </>
  );
}
