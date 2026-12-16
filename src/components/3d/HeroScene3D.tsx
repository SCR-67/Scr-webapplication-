import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const FloatingShowcaseGroup: React.FC = () => {
  const rigRef = useRef<THREE.Group>(null);
  const phoneRef = useRef<THREE.Group>(null);
  const watchRef = useRef<THREE.Group>(null);
  const shoeRef = useRef<THREE.Group>(null);
  const groceryRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const { x, y } = state.pointer;
    if (rigRef.current) {
      rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, x * 0.25, 0.05);
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, -y * 0.14, 0.05);
    }
    if (phoneRef.current) phoneRef.current.rotation.y += delta * 0.35;
    if (watchRef.current) watchRef.current.rotation.y -= delta * 0.42;
    if (shoeRef.current) shoeRef.current.rotation.y += delta * 0.28;
    if (groceryRef.current) groceryRef.current.rotation.x += delta * 0.3;
  });

  return (
    <group ref={rigRef}>
      {/* Central Orbital Halo */}
      <mesh rotation={[Math.PI / 2.2, 0.1, 0]} position={[0, -0.2, -0.5]}>
        <torusGeometry args={[2.75, 0.02, 16, 100]} />
        <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={0.9} metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 1.8, -0.25, 0]} position={[0, 0.1, -0.5]}>
        <torusGeometry args={[3.2, 0.015, 16, 100]} />
        <meshStandardMaterial color="#d4af37" emissive="#d4af37" emissiveIntensity={0.6} metalness={0.9} roughness={0.2} />
      </mesh>

      {/* 1. Floating 3D Smartphone (Electronics) */}
      <Float speed={1.8} rotationIntensity={0.35} floatIntensity={0.6}>
        <group ref={phoneRef} position={[-1.55, 0.75, 0.4]} rotation={[0.15, 0.4, -0.1]}>
          <mesh>
            <boxGeometry args={[0.82, 1.58, 0.09]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.048]}>
            <planeGeometry args={[0.74, 1.48]} />
            <meshStandardMaterial color="#050b16" emissive="#00d4ff" emissiveIntensity={0.22} metalness={0.5} roughness={0.1} />
          </mesh>
          {/* Camera island */}
          <mesh position={[-0.2, 0.52, -0.055]}>
            <boxGeometry args={[0.28, 0.28, 0.03]} />
            <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      </Float>

      {/* 2. Floating 3D Luxury Sneaker Silhouette (Fashion) */}
      <Float speed={2.1} rotationIntensity={0.4} floatIntensity={0.55}>
        <group ref={shoeRef} position={[1.55, 0.55, 0.2]} rotation={[0.2, -0.55, 0.12]}>
          {/* Midsole */}
          <mesh position={[0, -0.22, 0]}>
            <boxGeometry args={[1.45, 0.24, 0.54]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.2} roughness={0.4} />
          </mesh>
          {/* Upper */}
          <mesh position={[-0.08, 0.04, 0]}>
            <boxGeometry args={[1.25, 0.34, 0.48]} />
            <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* High-top collar */}
          <mesh position={[-0.42, 0.34, 0]}>
            <boxGeometry args={[0.48, 0.38, 0.46]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
          </mesh>
          {/* Electric accent bar */}
          <mesh position={[0.1, 0.02, 0.25]}>
            <boxGeometry args={[0.72, 0.08, 0.02]} />
            <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={0.8} />
          </mesh>
        </group>
      </Float>

      {/* 3. Floating 3D Chronograph Smartwatch (Luxury & Tech) */}
      <Float speed={1.5} rotationIntensity={0.45} floatIntensity={0.5}>
        <group ref={watchRef} position={[0.15, -0.95, 0.8]} rotation={[0.25, 0.2, -0.15]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.52, 0.52, 0.16, 32]} />
            <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0, 0.085]}>
            <circleGeometry args={[0.44, 32]} />
            <meshStandardMaterial color="#040812" emissive="#00d4ff" emissiveIntensity={0.18} metalness={0.4} roughness={0.1} />
          </mesh>
          <mesh position={[0, 0.68, 0]}>
            <boxGeometry args={[0.38, 0.65, 0.08]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.68, 0]}>
            <boxGeometry args={[0.38, 0.65, 0.08]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.45} />
          </mesh>
        </group>
      </Float>

      {/* 4. Floating 3D Gourmet & Lifestyle Gem Box (Groceries / Home) */}
      <Float speed={2.3} rotationIntensity={0.5} floatIntensity={0.65}>
        <group ref={groceryRef} position={[-0.2, 1.35, -0.5]}>
          <mesh>
            <octahedronGeometry args={[0.48, 0]} />
            <meshStandardMaterial color="#10b981" metalness={0.82} roughness={0.18} emissive="#059669" emissiveIntensity={0.25} />
          </mesh>
          <mesh rotation={[0.6, 0.4, 0]}>
            <torusGeometry args={[0.72, 0.025, 16, 48]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.9} roughness={0.15} />
          </mesh>
        </group>
      </Float>
    </group>
  );
};

export const HeroScene3D: React.FC = () => {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div className="w-full h-[360px] sm:h-[440px] lg:h-[520px] relative">
      <Canvas dpr={[1, isMobile ? 1.5 : 2]} camera={{ position: [0, 0, 5.6], fov: 44 }}>
        <ambientLight intensity={0.55} />
        <directionalLight position={[5, 6, 5]} intensity={2.4} color="#ffffff" />
        <pointLight position={[-4, 2, 3]} intensity={5} color="#00d4ff" distance={14} />
        <pointLight position={[4, -2, 3]} intensity={4.5} color="#d4af37" distance={14} />
        <Sparkles count={isMobile ? 45 : 90} scale={[8, 6, 5]} size={1.8} speed={0.35} color="#38bdf8" />
        <FloatingShowcaseGroup />
      </Canvas>
    </div>
  );
};
