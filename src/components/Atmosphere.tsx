import { useRef, useMemo, useEffect, useContext } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { AppContext } from '../App';

// Function to generate points from text using a 2D Canvas
function getTextPoints(text: string, count: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048; // Doubled width to prevent text clipping
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.font = 'bold 140px serif'; // Much larger font to increase resolution
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const validPoints = [];
  
  // Sample every pixel instead of every 2nd pixel for higher density
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      const index = (y * canvas.width + x) * 4;
      if (imgData[index] > 128) {
        // Map to 3D space coordinates (centered and scaled)
        validPoints.push({
          x: (x - canvas.width / 2) * 0.0025, // Adjusted scale so wider canvas fits in frustum
          y: -(y - canvas.height / 2) * 0.0025,
          z: 0.5 
        });
      }
    }
  }
  
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = validPoints[Math.floor(Math.random() * validPoints.length)] || {x: 0, y: 0, z: 0};
    // Drastically reduce X/Y noise so the letters are sharp and highly legible
    points[i * 3] = p.x + (Math.random() - 0.5) * 0.01;
    points[i * 3 + 1] = p.y + (Math.random() - 0.5) * 0.01;
    points[i * 3 + 2] = p.z + (Math.random() - 0.5) * 0.1; // slight volume
  }
  
  return points;
}

export default function Atmosphere() {
  const { appState } = useContext(AppContext);
  const particlesRef = useRef<THREE.Points>(null);
  const count = 5000; 

  const transitionProgress = useRef({ val: 0 });

  const [ambientPositions, textPositions, scales, speeds] = useMemo(() => {
    const ambient = new Float32Array(count * 3);
    const scalesArr = new Float32Array(count);
    const speedsArr = new Float32Array(count);
    
    const textPts = getTextPoints('RIVERS OF BLOOD', count);

    for (let i = 0; i < count; i++) {
      // The button is roughly at bottom center of the screen in 3D space: x=0, y=-2.5, z=2.0
      // We generate a tight spherical cluster around this point
      const radius = Math.random() * 0.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      ambient[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      ambient[i * 3 + 1] = -2.8 + radius * Math.cos(phi); // Y offset downwards
      ambient[i * 3 + 2] = 3.0 + radius * Math.sin(phi) * Math.sin(theta); // Z offset closer

      scalesArr[i] = Math.random();
      speedsArr[i] = Math.random() * 0.5 + 0.5; // Faster swirling
    }
    return [ambient, textPts, scalesArr, speedsArr];
  }, []);

  useEffect(() => {
    if (appState === 'transitioning') {
      // When the button is clicked, animate the particles sucking into the vortex
      gsap.to(transitionProgress.current, {
        val: 1,
        duration: 3,
        ease: "power2.inOut"
      });
    } else if (appState === 'overview') {
      // Ensure it stays as text before click
      gsap.killTweensOf(transitionProgress.current);
      transitionProgress.current.val = 0;
    }
  }, [appState]);

  useFrame((state) => {
    if (!particlesRef.current) return;
    const time = state.clock.getElapsedTime();
    const progress = transitionProgress.current.val;
    
    // Rotate the whole system slightly (only when it's still text, otherwise it messes up the singularity targeting)
    if (progress === 0) {
      particlesRef.current.rotation.y = Math.sin(time * 0.2) * 0.05;
      particlesRef.current.rotation.x = Math.sin(time * 0.1) * 0.02;
    } else {
      // Lerp rotation back to 0 during transition so the target is precise
      particlesRef.current.rotation.y *= 0.9;
      particlesRef.current.rotation.x *= 0.9;
    }
    
    const positionsAttr = particlesRef.current.geometry.attributes.position;
    
    // The button singularity target
    const bx = 0;
    const by = -2.8;
    const bz = 3.0;
    
    // Easing curve: slow start, fast suck at the end
    const pull = Math.pow(progress, 3);
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      const tx = textPositions[i3];
      const ty = textPositions[i3 + 1];
      const tz = textPositions[i3 + 2];
      
      // Vector from text to the button
      const dx = bx - tx;
      const dy = by - ty;
      const dz = bz - tz;
      
      // Base linear pull
      let cx = tx + dx * pull;
      let cy = ty + dy * pull;
      let cz = tz + dz * pull;
      
      // Add the swirling vortex effect
      if (progress > 0) {
        // Distance to the button
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
        
        // Swirl radius starts small, gets huge in the middle, and collapses to 0 at the end
        // progress * (1 - pull) gives a nice bell curve that collapses at progress=1
        const swirlRadius = progress * (1.0 - pull) * dist * 1.5; 
        
        // Spin angle accelerates as it gets closer
        const speed = speeds[i];
        const angle = time * speed * 15 * progress + (i * 0.1); 
        
        // Apply spiral in the X/Y plane (screen space)
        cx += Math.cos(angle) * swirlRadius;
        cy += Math.sin(angle) * swirlRadius;
        
        // Add a slight Z-swirl so it looks 3D
        cz += Math.sin(angle * 1.5) * swirlRadius * 0.5;
      }
      
      positionsAttr.array[i3] = cx;
      positionsAttr.array[i3 + 1] = cy;
      positionsAttr.array[i3 + 2] = cz;
    }
    positionsAttr.needsUpdate = true;
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[ambientPositions, 3]} // Will be overwritten in useFrame anyway
        />
        <bufferAttribute
          attach="attributes-size"
          args={[scales, 1]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color="#ff2200"
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
