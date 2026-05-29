import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MotionValue } from 'framer-motion';

interface LoreBackgroundProps {
  scrollProgress: MotionValue<number>;
}

const FRAME_COUNT = 273;

function ImageSequence({ scrollProgress }: LoreBackgroundProps) {
  const { viewport } = useThree();
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);
  
  const texture = useMemo(() => {
    const tex = new THREE.Texture();
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const images = useMemo(() => {
    const imgs: HTMLImageElement[] = [];
    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();
      // Preload the first few frames eagerly, let the rest load naturally
      img.src = `/Lore/ezgif-frame-${String(i).padStart(3, '0')}.jpg`;
      imgs.push(img);
    }
    return imgs;
  }, []);

  useFrame(() => {
    const progress = scrollProgress.get();
    let frameIndex = Math.floor(progress * (FRAME_COUNT - 1));
    
    // Simulate 8fps out of an 18fps source by updating every ~2.25 frames
    frameIndex = Math.floor(Math.floor(frameIndex / 2.25) * 2.25);
    frameIndex = Math.max(0, Math.min(FRAME_COUNT - 1, frameIndex));
    
    const img = images[frameIndex];
    if (img && img.complete && img.naturalWidth > 0 && materialRef.current) {
      texture.image = img;
      texture.needsUpdate = true;
      materialRef.current.map = texture;
    }
  });

  // Calculate scaling to cover the viewport (like object-fit: cover)
  // Assuming video aspect ratio is 16:9
  const videoAspect = 16 / 9;
  const viewportAspect = viewport.width / viewport.height;
  
  let scaleX = viewport.width;
  let scaleY = viewport.height;
  
  if (viewportAspect > videoAspect) {
    scaleY = viewport.width / videoAspect;
  } else {
    scaleX = viewport.height * videoAspect;
  }

  // Multiply by 3 because camera is at z=5, plane is at z=-10. (Distance 15 vs 5)
  const distScale = 3;

  return (
    <mesh scale={[scaleX * distScale, scaleY * distScale, 1]} position={[0, 0, -10]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial ref={materialRef} map={texture} color="#ffffff" />
    </mesh>
  );
}

export function AshParticles({ scrollProgress }: LoreBackgroundProps) {
  const count = 1500;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 100;
      const factor = 0.5 + Math.random() * 0.5;
      const speed = 0.01 + Math.random() * 0.02;
      const xFactor = -10 + Math.random() * 20;
      const yFactor = -10 + Math.random() * 20;
      const zFactor = -15 + Math.random() * 15; // Behind text, in front of video
      temp.push({ t, factor, speed, xFactor, yFactor, zFactor, mx: 0, my: 0 });
    }
    return temp;
  }, [count]);

  useFrame((state) => {
    if (!meshRef.current) return;
    
    // As scroll progress increases, particles become faster and more chaotic
    const progress = scrollProgress.get();
    const chaos = 1 + progress * 3;
    const scrollSpeedY = progress * 10;
    
    particles.forEach((particle, i) => {
      let { t, factor, speed, xFactor, yFactor, zFactor } = particle;
      
      t = particle.t += speed * chaos;
      
      const b = Math.sin(t) + Math.cos(t * 2) / 10;
      const s = Math.cos(t);
      
      particle.mx += (state.pointer.x * 5 - particle.mx) * 0.01;
      particle.my += (state.pointer.y * 5 - particle.my) * 0.01;
      
      // Calculate wrapped Y position so they loop
      const yPos = (yFactor + t * factor + scrollSpeedY) % 20 - 10;
      
      dummy.position.set(
        xFactor + Math.cos((t / 10) * factor) + particle.mx,
        yPos + b + particle.my,
        zFactor + Math.sin((t / 10) * factor)
      );
      
      // Scale changes based on scroll to make them feel like they are swelling with power
      const currentScale = (s * 0.02) * (1 + progress);
      dummy.scale.set(currentScale, currentScale, currentScale);
      
      dummy.rotation.set(s * 5, s * 5, s * 5);
      dummy.updateMatrix();
      
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      
      // We can also colorize them red as progress increases using colors array
      // but InstancedMesh handles basic colors well if we use instanceColor
      const color = new THREE.Color();
      // Interpolate from ash grey to glowing crimson based on progress
      const isCrimson = Math.random() < progress;
      if (isCrimson) {
        color.setRGB(0.8 + Math.random()*0.2, Math.random()*0.1, Math.random()*0.1);
      } else {
        color.setRGB(0.2, 0.2, 0.2);
      }
      meshRef.current!.setColorAt(i, color);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

export function LoreBackground({ scrollProgress }: LoreBackgroundProps) {
  // Fog changes from dark to red as we scroll
  const fogColor = new THREE.Color("#050000");
  
  useFrame(() => {
    const progress = scrollProgress.get();
    // Fade fog to deep crimson near the end
    fogColor.setRGB(
      0.02 + progress * 0.15, 
      0, 
      0
    );
  });

  return (
    <>
      <color attach="background" args={['#000000']} />
      <fogExp2 attach="fog" color={fogColor} density={0.05} />
      <ImageSequence scrollProgress={scrollProgress} />
      
      {/* Subtle lighting for particles if we switch to standard material later */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} color="red" />
    </>
  );
}
