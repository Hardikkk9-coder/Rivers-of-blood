import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VariantType } from '../../App';

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    
    // Removed the wavy curve so the blade is perfectly straight
    // The tapering remains for the sharp tip
    vec3 pos = position;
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
  uniform float uHover;
  uniform vec3 uBaseColor;
  uniform vec3 uEnergyColor;
  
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
    // Edge glow (blade edge is along local X axis)
    float edgeMask = smoothstep(0.8, 1.0, vUv.x); 
    
    // Veins/Energy
    vec2 noiseUv = vUv * vec2(2.0, 10.0);
    noiseUv.y -= uTime * 0.5;
    float n = noise(noiseUv * 5.0) * noise(noiseUv * 2.0);
    
    // Energy Color
    vec3 energyColor = uEnergyColor * n * 2.0;
    energyColor *= smoothstep(0.2, 0.8, n); // Threshold for veins
    
    // Edge Color
    vec3 edgeGlowColor = uEnergyColor * edgeMask * 4.0; 
    
    // Combine
    vec3 finalColor = uBaseColor;
    finalColor += energyColor * (0.5 + uHover * 2.0); 
    finalColor += edgeGlowColor * (0.5 + uHover * 3.0); 
    
    // Fake Specular
    vec3 viewDir = normalize(cameraPosition - vPosition);
    vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
    vec3 halfVector = normalize(lightDir + viewDir);
    float NdotH = max(0.0, dot(vNormal, halfVector));
    float specular = pow(NdotH, 32.0);
    finalColor += specular * vec3(1.0, 0.8, 0.8) * 0.5;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

interface GallerySwordProps {
  variant: VariantType;
  mouseHovered: boolean;
}

export default function GallerySword({ variant, mouseHovered }: GallerySwordProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  
  const targetColors = useMemo(() => {
    switch (variant) {
      case 'water':
        return { base: new THREE.Color(0.05, 0.1, 0.15), energy: new THREE.Color(0.0, 0.9, 1.0) };
      case 'lightning':
        return { base: new THREE.Color(0.05, 0.05, 0.1), energy: new THREE.Color(0.7, 0.0, 1.0) };
      case 'blood':
      default:
        return { base: new THREE.Color(0.1, 0.05, 0.05), energy: new THREE.Color(1.0, 0.0, 0.0) };
    }
  }, [variant]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uHover: { value: 0 },
    uBaseColor: { value: targetColors.base.clone() },
    uEnergyColor: { value: targetColors.energy.clone() },
  }), []);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      
      // Lerp colors based on variant
      materialRef.current.uniforms.uBaseColor.value.lerp(targetColors.base, 0.05);
      materialRef.current.uniforms.uEnergyColor.value.lerp(targetColors.energy, 0.05);
      
      // Lerp hover uniform
      materialRef.current.uniforms.uHover.value = THREE.MathUtils.lerp(
        materialRef.current.uniforms.uHover.value,
        mouseHovered ? 1 : 0,
        0.1
      );
    }
    
    if (groupRef.current) {
      // Slow constant levitation and rotation for the Gallery
      const idleY = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
      groupRef.current.position.y = idleY;
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* The Blade - centered vertically so the whole sword rotates nicely around its center */}
      <group position={[0, 2.5, 0]}>
        <mesh ref={meshRef}>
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
        <mesh position={[0, -3.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.3, 0.05, 16, 32]} />
          <meshStandardMaterial color="#333333" metalness={1} roughness={0.2} emissive="#111111" />
        </mesh>

        {/* Tsuka (Handle) */}
        <mesh position={[0, -3.9, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 1.8, 16]} />
          <meshStandardMaterial color="#222222" roughness={0.9} emissive="#000000" />
        </mesh>
        
        {/* Pommel */}
        <mesh position={[0, -4.8, 0]}>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial color="#333333" metalness={1} roughness={0.2} emissive="#111111" />
        </mesh>
      </group>
    </group>
  );
}
