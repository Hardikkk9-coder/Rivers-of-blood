import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    
    // Apply organic displacement
    vec3 pos = position;
    
    // Wavy curve
    float curve = sin(pos.y * 0.5) * 0.2;
    pos.x += curve;
    
    // Tapering
    if (pos.y > 0.0) {
      pos.x *= max(0.0, 1.0 - (pos.y * 0.15));
      pos.z *= max(0.0, 1.0 - (pos.y * 0.15));
    }

    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  
  uniform float uTime;
  uniform float uAwakening;
  uniform float uHover;
  uniform float uReveal;
  
  // Basic Simplex Noise function (hash based)
  float hash(vec2 p) { return fract(1e4 * sin(17.0 * p.x + p.y * 0.1) * (0.1 + abs(sin(p.y * 13.0 + p.x)))); }
  float noise(vec2 x) {
    vec2 i = floor(x);
    vec2 f = fract(x);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  void main() {
    // Reveal mask (fades in from bottom to top)
    float revealMask = smoothstep(uReveal - 1.0, uReveal + 1.0, vPosition.y);
    if (revealMask <= 0.0) discard;
    
    // Edge glow (blade edge is along local X axis, let's just make it glow along the right side of the UV)
    float edgeMask = smoothstep(0.8, 1.0, vUv.x); 
    
    // Blood veins
    vec2 noiseUv = vUv * vec2(2.0, 10.0);
    noiseUv.y -= uTime * 0.5;
    float n = noise(noiseUv * 5.0) * noise(noiseUv * 2.0);
    
    // Base Obsidian Color (brighter so it's visible)
    vec3 baseColor = vec3(0.1, 0.05, 0.05);
    
    // Blood Color
    vec3 bloodColor = vec3(1.0, 0.0, 0.0) * n * 2.0;
    bloodColor *= smoothstep(0.2, 0.8, n); // Threshold for veins
    
    // Edge Color
    vec3 edgeGlowColor = vec3(1.0, 0.1, 0.0) * edgeMask * 4.0; // High intensity for bloom
    
    // Combine
    vec3 finalColor = baseColor;
    finalColor += bloodColor * (0.5 + uHover * 1.0 + uAwakening * 5.0); // Veins glow on hover
    finalColor += edgeGlowColor * (0.5 + uHover * 1.5 + uAwakening * 3.0); // Edge intensifies on hover
    
    // Fake Specular
    vec3 viewDir = normalize(cameraPosition - vPosition);
    vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
    vec3 halfVector = normalize(lightDir + viewDir);
    float NdotH = max(0.0, dot(vNormal, halfVector));
    float specular = pow(NdotH, 32.0);
    finalColor += specular * vec3(1.0, 0.8, 0.8) * 0.5;

    gl_FragColor = vec4(finalColor * revealMask, 1.0);
  }
`;

export default function Sword() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const isHolding = useRef(false);
  const { camera } = useThree();

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uAwakening: { value: 0 },
    uHover: { value: 0 },
    uReveal: { value: -10.0 } // Start completely hidden
  }), []);

  useEffect(() => {
    // Opening Sequence: wait 2 seconds, then slowly reveal
    gsap.to(uniforms.uReveal, {
      value: 10.0,
      duration: 12,
      delay: 2,
      ease: "power2.inOut"
    });
    
    // Initial camera pan
    gsap.fromTo(camera.position, 
      { x: -3, z: 2 },
      { x: 0, z: 5, duration: 12, delay: 2, ease: "power2.out", overwrite: "auto" }
    );
  }, [camera, uniforms.uReveal]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
    
    if (groupRef.current) {
      // Idle breathing
      const idleY = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      const idleRot = Math.sin(state.clock.elapsedTime * 0.2) * 0.05;

      // Scroll synchronization
      const maxScroll = document.body.scrollHeight - window.innerHeight;
      const scrollP = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      
      // Interpolate based on scroll (using lerp for smoothness)
      // Section 1 (0): Center
      // Section 2 (0.5): Rotated 90 deg, moved left
      // Section 3 (1.0): Rotated 45 deg, moved right
      
      const targetRotY = scrollP < 0.5 
        ? THREE.MathUtils.lerp(0, Math.PI / 2, scrollP * 2)
        : THREE.MathUtils.lerp(Math.PI / 2, Math.PI / 4, (scrollP - 0.5) * 2);
        
      const targetPosX = scrollP < 0.5
        ? THREE.MathUtils.lerp(0, -1.5, scrollP * 2)
        : THREE.MathUtils.lerp(-1.5, 1.5, (scrollP - 0.5) * 2);

      // Smoothly apply targets using GSAP-like manual lerp to avoid stutter
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, idleY, 0.1);
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetPosX, 0.05);
      
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY + idleRot, 0.05);
      
      // If at section 3 (scrollP > 0.8), trigger the awakening glow automatically!
      if (!isHolding.current && materialRef.current) {
        const autoGlow = scrollP > 0.8 ? (scrollP - 0.8) * 5 : 0;
        // Apply manual lerp to the awakening uniform for ultra-smooth scroll glow
        materialRef.current.uniforms.uAwakening.value = THREE.MathUtils.lerp(
          materialRef.current.uniforms.uAwakening.value,
          autoGlow,
          0.1
        );
      }
    }
  });

  const handlePointerOver = () => {
    document.body.style.cursor = 'pointer';
    if (materialRef.current) {
      gsap.to(materialRef.current.uniforms.uHover, {
        value: 1,
        duration: 0.5,
        ease: "power2.out"
      });
    }
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'default';
    if (materialRef.current) {
      gsap.to(materialRef.current.uniforms.uHover, {
        value: 0,
        duration: 0.5,
        ease: "power2.out"
      });
    }
    if (isHolding.current) {
      handlePointerUp(); // Only trigger release animation if they were holding
    }
  };

  const handlePointerDown = () => {
    isHolding.current = true;
    gsap.to(camera.position, {
      z: 3,
      duration: 3,
      ease: "power2.inOut",
      overwrite: "auto"
    });
    
    if (materialRef.current) {
      gsap.to(materialRef.current.uniforms.uAwakening, {
        value: 1,
        duration: 3,
        overwrite: "auto"
      });
    }
  };

  const handlePointerUp = () => {
    if (!isHolding.current) return;
    isHolding.current = false;
    
    gsap.to(camera.position, {
      z: 5,
      duration: 1,
      ease: "power2.out",
      overwrite: "auto"
    });
    
    if (materialRef.current) {
      gsap.to(materialRef.current.uniforms.uAwakening, {
        value: 0,
        duration: 1,
        overwrite: "auto"
      });
    }
  };

  return (
    <group ref={groupRef} rotation={[0, 0, -Math.PI / 6]}>
      {/* The Blade */}
      <mesh 
        ref={meshRef}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <boxGeometry args={[0.4, 6, 0.05, 10, 50, 2]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent={true}
        />
      </mesh>
      
      {/* Tsuba (Guard) */}
      <mesh position={[0, -3.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.05, 16, 32]} />
        <meshStandardMaterial color="#ffd700" metalness={1} roughness={0.2} emissive="#331100" />
      </mesh>

      {/* Tsuka (Handle) */}
      <mesh position={[0, -4.0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 1.8, 16]} />
        <meshStandardMaterial color="#aaaaaa" roughness={0.9} emissive="#111111" />
      </mesh>
      
      {/* Pommel */}
      <mesh position={[0, -4.9, 0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#ffd700" metalness={1} roughness={0.2} emissive="#331100" />
      </mesh>
    </group>
  );
}
