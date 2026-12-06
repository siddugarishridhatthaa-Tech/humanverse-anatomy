import React, { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Environment } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useLearning } from '../../context/LearningContext';
import { ErrorBoundary, LoadingPulse } from '../ui/Primitives';

interface AnatomyCanvasProps {
  children: React.ReactNode;
  cameraPosition?: [number, number, number];
  controlsTarget?: [number, number, number];
  controlsRef?: React.RefObject<OrbitControlsImpl | null>;
  showGridRing?: boolean;
  showParticles?: boolean;
  className?: string;
}

const HolographicFloor: React.FC = () => (
  <group position={[0, -1.02, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <ringGeometry args={[0.55, 0.58, 64]} />
      <meshBasicMaterial color="#00f0ff" transparent opacity={0.55} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.88, 0.9, 64]} />
      <meshBasicMaterial color="#3b82f6" transparent opacity={0.3} />
    </mesh>
    <gridHelper args={[4, 24, '#0891b2', '#0f172a']} position={[0, -0.01, 0]} />
  </group>
);

export const AnatomyCanvas: React.FC<AnatomyCanvasProps> = ({
  children,
  cameraPosition = [0, 0.35, 2.35],
  controlsTarget = [0, 0.15, 0],
  controlsRef,
  showGridRing = true,
  showParticles = true,
  className = 'h-full w-full',
}) => {
  const { qualityPreset } = useLearning();
  const internalRef = useRef<OrbitControlsImpl | null>(null);
  const activeRef = controlsRef || internalRef;

  const dpr: [number, number] =
    qualityPreset === 'high' ? [1, 2] : qualityPreset === 'balanced' ? [1, 1.5] : [0.75, 1];

  return (
    <ErrorBoundary fallbackLabel="3D WebGL Viewport Recovery">
      <div className={`relative overflow-hidden ${className}`}>
        <Canvas
          dpr={dpr}
          camera={{ position: cameraPosition, fov: 42, near: 0.05, far: 60 }}
          gl={{ antialias: qualityPreset !== 'performance', powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#030611']} />
          <fog attach="fog" args={['#030611', 6, 18]} />

          <ambientLight intensity={0.65} />
          <directionalLight position={[3, 5, 4]} intensity={1.35} color="#e0f2fe" />
          <directionalLight position={[-4, 2, -3]} intensity={0.75} color="#8b5cf6" />
          <pointLight position={[0, 2, 2.5]} intensity={0.9} color="#00f0ff" />

          {qualityPreset !== 'performance' && <Environment preset="city" environmentIntensity={0.25} />}
          {showParticles && qualityPreset !== 'performance' && (
            <Stars radius={12} depth={20} count={qualityPreset === 'high' ? 750 : 300} factor={2} saturation={0.3} fade speed={0.6} />
          )}

          <Suspense fallback={null}>
            {children}
          </Suspense>

          {showGridRing && <HolographicFloor />}

          <OrbitControls
            ref={activeRef as React.RefObject<OrbitControlsImpl>}
            target={controlsTarget}
            enableDamping
            dampingFactor={0.08}
            minDistance={0.35}
            maxDistance={6.5}
          />
        </Canvas>
      </div>
    </ErrorBoundary>
  );
};

export const CanvasLoadingOverlay: React.FC<{ progress: number; label?: string }> = ({
  progress,
  label,
}) => {
  if (progress >= 100) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-lab-950/75 backdrop-blur-sm">
      <LoadingPulse label={label || 'Loading GLB Anatomical Asset...'} progress={progress} />
    </div>
  );
};
