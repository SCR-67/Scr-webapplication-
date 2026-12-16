import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { SCRLogo } from './SCRLogo';

interface CinematicIntroProps {
  onComplete: () => void;
}

// Sculpted 3D Metallic SCR Lettermark built from precision Three.js geometry (zero external font fetch failure)
const MetallicSCRSculpture: React.FC<{ groupRef: React.RefObject<THREE.Group> }> = ({ groupRef }) => {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);

  const silverMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#e2e8f0'),
        metalness: 0.94,
        roughness: 0.16,
      }),
    []
  );

  const obsidianMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#0c1220'),
        metalness: 0.85,
        roughness: 0.25,
      }),
    []
  );

  const electricMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#00d4ff'),
        emissive: new THREE.Color('#00d4ff'),
        emissiveIntensity: 1.4,
        metalness: 0.5,
        roughness: 0.2,
      }),
    []
  );

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#d4af37'),
        emissive: new THREE.Color('#b45309'),
        emissiveIntensity: 0.45,
        metalness: 0.92,
        roughness: 0.18,
      }),
    []
  );

  useFrame((_, delta) => {
    if (ring1.current) ring1.current.rotation.z += delta * 0.45;
    if (ring2.current) ring2.current.rotation.z -= delta * 0.3;
  });

  return (
    <group ref={groupRef}>
      {/* Outer Orbital Metallic Gimbal Rings */}
      <mesh ref={ring1} rotation={[Math.PI * 0.18, 0.2, 0]}>
        <torusGeometry args={[2.55, 0.035, 24, 96]} />
        <primitive object={electricMat} attach="material" />
      </mesh>
      <mesh ref={ring2} rotation={[-Math.PI * 0.24, -0.35, 0]}>
        <torusGeometry args={[2.95, 0.025, 24, 96]} />
        <primitive object={goldMat} attach="material" />
      </mesh>

      {/* Backing Obsidian Hex Plate */}
      <mesh position={[0, 0, -0.28]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.95, 1.95, 0.12, 6]} />
        <primitive object={obsidianMat} attach="material" />
      </mesh>

      {/* 3D Letter "S" (left) */}
      <group position={[-1.08, 0, 0.06]}>
        <mesh position={[0, 0.46, 0]} material={silverMat}>
          <boxGeometry args={[0.72, 0.18, 0.28]} />
        </mesh>
        <mesh position={[-0.27, 0.23, 0]} material={silverMat}>
          <boxGeometry args={[0.18, 0.32, 0.28]} />
        </mesh>
        <mesh position={[0, 0, 0]} material={electricMat}>
          <boxGeometry args={[0.72, 0.18, 0.32]} />
        </mesh>
        <mesh position={[0.27, -0.23, 0]} material={silverMat}>
          <boxGeometry args={[0.18, 0.32, 0.28]} />
        </mesh>
        <mesh position={[0, -0.46, 0]} material={silverMat}>
          <boxGeometry args={[0.72, 0.18, 0.28]} />
        </mesh>
      </group>

      {/* 3D Letter "C" (center) */}
      <group position={[0, 0, 0.06]}>
        <mesh position={[0, 0.46, 0]} material={silverMat}>
          <boxGeometry args={[0.72, 0.18, 0.28]} />
        </mesh>
        <mesh position={[-0.27, 0, 0]} material={silverMat}>
          <boxGeometry args={[0.18, 1.1, 0.28]} />
        </mesh>
        <mesh position={[0, -0.46, 0]} material={silverMat}>
          <boxGeometry args={[0.72, 0.18, 0.28]} />
        </mesh>
      </group>

      {/* 3D Letter "R" (right) */}
      <group position={[1.08, 0, 0.06]}>
        <mesh position={[-0.27, 0, 0]} material={silverMat}>
          <boxGeometry args={[0.18, 1.1, 0.28]} />
        </mesh>
        <mesh position={[0, 0.46, 0]} material={silverMat}>
          <boxGeometry args={[0.68, 0.18, 0.28]} />
        </mesh>
        <mesh position={[0.25, 0.23, 0]} material={silverMat}>
          <boxGeometry args={[0.18, 0.34, 0.28]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} material={silverMat}>
          <boxGeometry args={[0.68, 0.18, 0.28]} />
        </mesh>
        <mesh position={[0.12, -0.28, 0]} rotation={[0, 0, -0.52]} material={goldMat}>
          <boxGeometry args={[0.18, 0.56, 0.3]} />
        </mesh>
      </group>
    </group>
  );
};

// Volumetric Light Beams & Camera GSAP Rig
const IntroRig: React.FC<{ isMobile: boolean }> = ({ isMobile }) => {
  const { camera } = useThree();
  const logoGroup = useRef<THREE.Group>(null);
  const beamLeft = useRef<THREE.Mesh>(null);
  const beamRight = useRef<THREE.Mesh>(null);

  useEffect(() => {
    camera.position.set(0, 0.6, isMobile ? 10.5 : 8.8);
    if (logoGroup.current) {
      logoGroup.current.scale.set(0.15, 0.15, 0.15);
      logoGroup.current.rotation.set(0.7, -1.6, 0.25);
    }

    const tl = gsap.timeline();
    tl.to(camera.position, {
      x: 0,
      y: 0,
      z: isMobile ? 6.8 : 5.1,
      duration: 2.8,
      ease: 'power3.out',
    });

    if (logoGroup.current) {
      tl.to(
        logoGroup.current.scale,
        { x: 1, y: 1, z: 1, duration: 1.8, ease: 'expo.out' },
        0.35
      );
      tl.to(
        logoGroup.current.rotation,
        { x: 0.05, y: 0.08, z: 0, duration: 2.4, ease: 'power3.out' },
        0.35
      );
      tl.to(
        logoGroup.current.rotation,
        { y: -0.08, duration: 1.5, ease: 'sine.inOut' },
        2.75
      );
    }

    return () => {
      tl.kill();
    };
  }, [camera, isMobile]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (beamLeft.current) beamLeft.current.rotation.z = 0.45 + Math.sin(t * 0.6) * 0.06;
    if (beamRight.current) beamRight.current.rotation.z = -0.45 - Math.cos(t * 0.6) * 0.06;
  });

  return (
    <>
      <color attach="background" args={['#020307']} />
      <fog attach="fog" args={['#020307', 6, 18]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={2.6} color="#ffffff" />
      <pointLight position={[-4, 2, 3]} intensity={5.5} color="#00d4ff" distance={14} />
      <pointLight position={[4, -2, 3]} intensity={4.5} color="#d4af37" distance={14} />
      <spotLight position={[0, 7, 4]} angle={0.45} penumbra={0.8} intensity={6} color="#e2e8f0" />

      {/* Volumetric Cinematic Light Rays */}
      <mesh ref={beamLeft} position={[-3.2, 2.6, -2.5]} rotation={[0, 0, 0.45]}>
        <coneGeometry args={[2.2, 10, 24, 1, true]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.075} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={beamRight} position={[3.2, 2.6, -2.5]} rotation={[0, 0, -0.45]}>
        <coneGeometry args={[2.2, 10, 24, 1, true]} />
        <meshBasicMaterial color="#d4af37" transparent opacity={0.065} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      <Sparkles
        count={isMobile ? 75 : 160}
        scale={[12, 8, 8]}
        size={2.2}
        speed={0.45}
        color="#7dd3fc"
      />
      <Sparkles
        count={isMobile ? 35 : 70}
        scale={[10, 7, 7]}
        size={2.6}
        speed={0.35}
        color="#fcd34d"
      />

      <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.25}>
        <MetallicSCRSculpture groupRef={logoGroup} />
      </Float>
    </>
  );
};

class WebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [isMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));

  const handleFinish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 0,
        duration: reducedMotion ? 0.2 : 0.65,
        ease: 'power2.inOut',
        onComplete,
      });
    } else {
      onComplete();
    }
  };

  useEffect(() => {
    if (reducedMotion) {
      const timer = setTimeout(handleFinish, 1400);
      return () => clearTimeout(timer);
    }

    const tl = gsap.timeline();
    if (taglineRef.current) {
      tl.fromTo(
        taglineRef.current,
        { opacity: 0, y: 24, letterSpacing: '0.5em' },
        { opacity: 1, y: 0, letterSpacing: '0.28em', duration: 1.0, ease: 'power3.out' },
        2.15
      );
    }

    const autoClose = setTimeout(() => {
      handleFinish();
    }, 4500);

    return () => {
      tl.kill();
      clearTimeout(autoClose);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] bg-[#020307] flex flex-col items-center justify-center overflow-hidden select-none"
      role="dialog"
      aria-label="SCR Cinematic Brand Introduction"
    >
      {/* Top Bar */}
      <div className="absolute top-5 right-5 z-20 flex items-center gap-3">
        <button
          onClick={handleFinish}
          className="group inline-flex items-center gap-2 rounded-full border border-silver-400/25 bg-obsidian-900/75 px-4 py-2 text-xs font-medium tracking-wider uppercase text-silver-200 backdrop-blur-md hover:border-electric-400 hover:text-electric-400 transition-all"
        >
          <span>Skip Intro</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* 3D Canvas or Reduced-Motion Fallback */}
      {!reducedMotion ? (
        <div className="absolute inset-0">
          <WebGLErrorBoundary
            fallback={
              <div className="w-full h-full flex items-center justify-center bg-[radial-gradient(circle_at_center,#0f172a_0%,#020307_70%)]">
                <SCRLogo size="lg" showTagline animated />
              </div>
            }
          >
            <Canvas dpr={[1, isMobile ? 1.5 : 2]} camera={{ fov: 45, near: 0.1, far: 50 }}>
              <IntroRig isMobile={isMobile} />
            </Canvas>
          </WebGLErrorBoundary>
        </div>
      ) : (
        <div className="relative z-10 flex flex-col items-center justify-center p-6">
          <SCRLogo size="lg" showTagline />
        </div>
      )}

      {/* Cinema Tagline HUD Overlay */}
      {!reducedMotion && (
        <div className="relative z-10 pointer-events-none mt-[290px] sm:mt-[330px] text-center px-4">
          <div
            ref={taglineRef}
            className="opacity-0 font-mono text-xs sm:text-sm md:text-base font-semibold uppercase tracking-[0.28em] gold-text drop-shadow-[0_0_16px_rgba(212,175,55,0.45)]"
          >
            SHOP. PLAY. EARN.
          </div>
          <p className="mt-2 text-[11px] font-mono tracking-[0.2em] text-silver-400/75 uppercase">
            SCR 3D Commerce Studio
          </p>
        </div>
      )}
    </div>
  );
};
