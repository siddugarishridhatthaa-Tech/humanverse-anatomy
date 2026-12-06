import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SystemId } from '../../types/anatomy';
import { GLBModelViewer } from './GLBModelViewer';

interface SystemPhysiology3DProps {
  systemId: SystemId;
  modelId: string;
  animatePhysiology: boolean;
  xrayMode: boolean;
  onLoadProgress?: (pct: number) => void;
}

export const SystemPhysiology3D: React.FC<SystemPhysiology3DProps> = ({
  systemId,
  modelId,
  animatePhysiology,
  xrayMode,
  onLoadProgress,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const particleRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (!animatePhysiology) return;

    if (rootRef.current) {
      if (systemId === 'respiratory') {
        const breath = 1 + Math.sin(t * 1.8) * 0.055;
        rootRef.current.scale.set(breath, 1 + Math.sin(t * 1.8) * 0.03, breath);
      } else if (systemId === 'circulatory') {
        const beat = 1 + Math.pow(Math.max(0, Math.sin(t * 3.8)), 4) * 0.06;
        rootRef.current.scale.setScalar(beat);
      } else {
        rootRef.current.rotation.y += delta * 0.25;
      }
    }

    if (particleRef.current) {
      particleRef.current.children.forEach((child, i) => {
        if (systemId === 'digestive') {
          const phase = (t * 0.35 + i * 0.25) % 1;
          child.position.set(Math.sin(phase * Math.PI * 3) * 0.28, 0.7 - phase * 1.4, 0.28);
        } else if (systemId === 'urinary') {
          const phase = (t * 0.45 + i * 0.25) % 1;
          child.position.set(i % 2 === 0 ? 0.25 : -0.25, 0.45 - phase * 1.1, 0.12);
        } else if (systemId === 'respiratory') {
          const phase = (t * 0.6 + i * 0.2) % 1;
          child.position.set((i % 2 === 0 ? 0.35 : -0.35) * Math.sin(phase * Math.PI), 0.7 - phase * 0.65, 0.15);
        }
      });
    }
  });

  // Fallback to human_master with isolated layer for systems sharing the full body GLB
  const useMasterLayer =
    modelId === 'circulatory_full' ||
    modelId === 'nervous_full' ||
    modelId === 'endocrine_full' ||
    modelId === 'reproductive_full' ||
    modelId === 'lymphatic_full';

  const masterLayers = {
    skin: false,
    skeleton: systemId === 'lymphatic' || systemId === 'endocrine',
    muscles: false,
    nervous: systemId === 'nervous',
    circulatory: systemId === 'circulatory',
    respiratory: false,
    digestive: false,
    urinary: false,
    endocrine: systemId === 'endocrine',
    reproductive: systemId === 'reproductive',
    lymphatic: systemId === 'lymphatic',
  };

  return (
    <group>
      <group ref={rootRef}>
        {useMasterLayer ? (
          <GLBModelViewer
            modelId="human_master"
            visibleLayers={masterLayers}
            xrayMode={xrayMode}
            onLoadProgress={onLoadProgress}
          />
        ) : (
          <GLBModelViewer
            modelId={modelId}
            xrayMode={xrayMode}
            onLoadProgress={onLoadProgress}
          />
        )}
      </group>

      {animatePhysiology && (systemId === 'digestive' || systemId === 'urinary' || systemId === 'respiratory') && (
        <group ref={particleRef}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshBasicMaterial
                color={
                  systemId === 'digestive'
                    ? '#f59e0b'
                    : systemId === 'urinary'
                    ? '#fde047'
                    : i % 2 === 0
                    ? '#00f0ff'
                    : '#f43f5e'
                }
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
