import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { Copy, Sparkles as SparkleIcon, Tag } from 'lucide-react';
import type { Coupon } from '../../types';
import { apiFetch } from '../../utils/api';
import { formatCooldown } from '../../utils/format';
import { soundFX } from '../../utils/sound';
import { useCart } from '../../context/CartContext';
import { useNotification } from '../../context/NotificationContext';

const SLICES = [
  { label: '5% OFF', color: '#1e293b', accent: '#38bdf8' },
  { label: '10% OFF', color: '#0f172a', accent: '#00d4ff' },
  { label: '15% OFF', color: '#1e293b', accent: '#d4af37' },
  { label: '20% OFF', color: '#0f172a', accent: '#38bdf8' },
  { label: '25% OFF', color: '#172554', accent: '#fbbf24' },
];

const Wheel3DMesh: React.FC<{ wheelRef: React.RefObject<THREE.Group> }> = ({ wheelRef }) => {
  const segmentAngle = (Math.PI * 2) / SLICES.length;
  const hubRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (hubRef.current) hubRef.current.rotation.z -= delta * 0.5;
  });

  return (
    <group rotation={[-0.28, 0, 0]}>
      {/* Pointer Needle at Top */}
      <mesh position={[0, 2.38, 0.25]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.18, 0.42, 4]} />
        <meshStandardMaterial color="#fbbf24" emissive="#d4af37" emissiveIntensity={0.8} metalness={0.9} roughness={0.15} />
      </mesh>

      <group ref={wheelRef}>
        {/* Outer Metallic Rim */}
        <mesh>
          <torusGeometry args={[2.12, 0.1, 24, 72]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.16} />
        </mesh>

        {/* 5 Metallic Wedge Slices */}
        {SLICES.map((slice, idx) => {
          const thetaStart = idx * segmentAngle - segmentAngle / 2 + Math.PI / 2;
          return (
            <group key={slice.label}>
              <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[2.04, 2.04, 0.18, 24, 1, false, thetaStart, segmentAngle - 0.03]} />
                <meshStandardMaterial color={slice.color} metalness={0.78} roughness={0.28} />
              </mesh>
              {/* Glowing Rim Pip */}
              <mesh
                position={[
                  Math.cos(idx * segmentAngle + Math.PI / 2) * 1.65,
                  Math.sin(idx * segmentAngle + Math.PI / 2) * 1.65,
                  0.13,
                ]}
              >
                <sphereGeometry args={[0.11, 16, 16]} />
                <meshStandardMaterial color={slice.accent} emissive={slice.accent} emissiveIntensity={1.1} />
              </mesh>
            </group>
          );
        })}

        {/* Center Gold Hub */}
        <mesh ref={hubRef} position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.22, 6]} />
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
        </mesh>
      </group>
    </group>
  );
};

interface SpinWheelGameProps {
  cooldownMs: number;
  rewardPoints: number;
  onRewardUpdate: () => void;
}

export const SpinWheelGame: React.FC<SpinWheelGameProps> = ({
  cooldownMs,
  rewardPoints,
  onRewardUpdate,
}) => {
  const wheelRef = useRef<THREE.Group>(null);
  const currentRotationRef = useRef(0);
  const [spinning, setSpinning] = useState(false);
  const [wonCoupon, setWonCoupon] = useState<Coupon | null>(null);
  const [wonLabel, setWonLabel] = useState<string | null>(null);
  const { applyCoupon } = useCart();
  const { notify } = useNotification();

  const handleSpin = async (usePoints = false) => {
    if (spinning) return;
    setSpinning(true);
    setWonCoupon(null);
    setWonLabel(null);

    try {
      const res = await apiFetch<{
        winnerIndex: number;
        prize: { label: string; discountPercent: number };
        coupon: Coupon;
        pointsEarned: number;
      }>('/api/games/spin', {
        method: 'POST',
        body: JSON.stringify({ usePoints }),
      });

      const segAngle = (Math.PI * 2) / SLICES.length;
      const targetAngle = -res.winnerIndex * segAngle;
      const extraSpins = Math.PI * 2 * 6;
      const nextRot = currentRotationRef.current + extraSpins + (targetAngle - (currentRotationRef.current % (Math.PI * 2)));
      currentRotationRef.current = nextRot;

      let lastTickStep = 0;
      if (wheelRef.current) {
        gsap.to(wheelRef.current.rotation, {
          z: nextRot,
          duration: 3.6,
          ease: 'power4.out',
          onUpdate: () => {
            if (!wheelRef.current) return;
            const step = Math.floor(wheelRef.current.rotation.z / (segAngle / 2));
            if (step !== lastTickStep) {
              lastTickStep = step;
              soundFX.tick();
            }
          },
          onComplete: () => {
            soundFX.win();
            setSpinning(false);
            setWonCoupon(res.coupon);
            setWonLabel(res.prize.label);
            onRewardUpdate();
            notify('Spin Wheel Jackpot!', `Won ${res.prize.label} Demo Coupon (${res.coupon.code})!`, 'success');
          },
        });
      } else {
        setSpinning(false);
        setWonCoupon(res.coupon);
        setWonLabel(res.prize.label);
        onRewardUpdate();
      }
    } catch (err) {
      setSpinning(false);
      notify('Spin Cooldown', (err as Error).message, 'info');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      {/* 3D Wheel Canvas */}
      <div className="lg:col-span-7 glass-panel rounded-3xl p-4 relative overflow-hidden">
        <div className="h-[340px] sm:h-[400px] w-full">
          <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 5.5], fov: 44 }}>
            <ambientLight intensity={0.7} />
            <directionalLight position={[4, 6, 5]} intensity={2.4} color="#ffffff" />
            <pointLight position={[-3, 2, 3]} intensity={4} color="#00d4ff" />
            <pointLight position={[3, -2, 3]} intensity={4} color="#d4af37" />
            <Sparkles count={40} scale={[6, 6, 3]} size={1.6} color="#fcd34d" />
            <Wheel3DMesh wheelRef={wheelRef} />
          </Canvas>
        </div>

        {/* Segment Legend */}
        <div className="flex flex-wrap justify-center gap-2 pb-2">
          {SLICES.map((s) => (
            <span
              key={s.label}
              className="rounded-full border border-silver-400/20 bg-obsidian-900/90 px-3 py-1 text-xs font-mono text-silver-200 flex items-center gap-1.5"
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.accent }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      {/* Controls & Prize Panel */}
      <div className="lg:col-span-5 space-y-5">
        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-500/15 border border-electric-400/30 px-3 py-1 text-xs font-mono text-electric-400">
            <SparkleIcon className="w-3.5 h-3.5" /> Game 1 • 3D Metallic Wheel
          </span>
          <h2 className="font-display text-2xl font-bold text-silver-100">SCR Spin The Wheel</h2>
          <p className="text-sm text-silver-400 leading-relaxed">
            Spin the 3D obsidian-and-gold prize wheel to win instant <strong className="text-silver-200">5%, 10%, 15%, 20%, or 25%</strong> demo promotional discount coupons saved directly to your wallet.
          </p>

          <div className="rounded-xl bg-obsidian-900/80 border border-silver-400/15 p-3.5 text-xs text-silver-300 space-y-1">
            <p className="font-semibold text-silver-100">How to Play:</p>
            <p>1. Click &ldquo;Spin Now&rdquo; to launch the 3D wheel.</p>
            <p>2. Free spin refreshes every 12h (prevents unlimited refresh farming).</p>
            <p>3. Apply your won coupon code directly in the SCR Cart!</p>
          </div>

          {cooldownMs > 0 ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-gold-400/30 bg-gold-500/10 p-3 text-xs font-mono text-gold-300">
                Free Spin Cooldown: {formatCooldown(cooldownMs)} remaining
              </div>
              {rewardPoints >= 300 && (
                <button
                  onClick={() => handleSpin(true)}
                  disabled={spinning}
                  className="btn-gold w-full py-3.5 text-sm"
                >
                  {spinning ? 'Spinning 3D Wheel...' : 'Unlock Bonus Spin (300 Points)'}
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={() => handleSpin(false)}
              disabled={spinning}
              className="btn-primary w-full py-4 text-base"
            >
              {spinning ? 'Spinning 3D Wheel...' : 'Spin The 3D Wheel Now'}
            </button>
          )}
        </div>

        {wonCoupon && (
          <div className="glass-panel rounded-2xl p-5 border border-emerald-400/40 space-y-3">
            <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              Demo Promotional Coupon Won! ({wonLabel})
            </p>
            <div className="flex items-center justify-between bg-obsidian-950 rounded-xl px-4 py-3 border border-silver-400/20">
              <span className="font-mono text-lg font-extrabold text-gold-400">{wonCoupon.code}</span>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(wonCoupon.code);
                  notify('Copied', `${wonCoupon.code} copied.`, 'info');
                }}
                className="text-xs text-silver-300 hover:text-electric-400 inline-flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" /> Copy
              </button>
            </div>
            <button
              onClick={() =>
                applyCoupon(wonCoupon.code).catch((err) => notify('Cart Note', err.message, 'info'))
              }
              className="btn-gold w-full py-2.5 text-xs"
            >
              <Tag className="w-3.5 h-3.5" /> Apply to Shopping Cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
