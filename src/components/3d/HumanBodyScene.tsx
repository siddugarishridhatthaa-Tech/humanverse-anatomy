import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ANATOMY_STRUCTURES } from '../../data/structuresData';
import { AnatomyStructure, LayerId } from '../../types/anatomy';
import { GLBModelViewer } from './GLBModelViewer';

export type CameraViewPreset = 'front' | 'back' | 'left' | 'right' | 'reset';

export const CAMERA_PRESETS: Record<
  CameraViewPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  front: { pos: [0, 0.2, 2.25], target: [0, 0.12, 0] },
  back: { pos: [0, 0.2, -2.25], target: [0, 0.12, 0] },
  left: { pos: [2.25, 0.2, 0], target: [0, 0.12, 0] },
  right: { pos: [-2.25, 0.2, 0], target: [0, 0.12, 0] },
  reset: { pos: [0.45, 0.28, 2.35], target: [0, 0.12, 0] },
};

interface HumanBodySceneProps {
  visibleLayers: Record<LayerId, boolean>;
  selectedStructure: AnatomyStructure | null;
  isolateSelected?: boolean;
  xrayMode?: boolean;
  bodyOpacity?: number;
  showHotspots?: boolean;
  autoRotate?: boolean;
  cameraGoal?: { pos: [number, number, number]; target: [number, number, number]; id: number } | null;
  controlsRef?: React.RefObject<OrbitControlsImpl | null>;
  onSelectStructure?: (structure: AnatomyStructure) => void;
  onHoverMesh?: (label: string | null) => void;
  onLoadProgress?: (pct: number) => void;
  onLoadError?: (err: string | null) => void;
}

export const HumanBodyScene: React.FC<HumanBodySceneProps> = ({
  visibleLayers,
  selectedStructure,
  isolateSelected = false,
  xrayMode = false,
  bodyOpacity = 1,
  showHotspots = true,
  autoRotate = false,
  cameraGoal = null,
  controlsRef,
  onSelectStructure,
  onHoverMesh,
  onLoadProgress,
  onLoadError,
}) => {
  const bodyGroupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  const animatingGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(),
    target: new THREE.Vector3(),
    active: false,
  });

  useEffect(() => {
    if (!cameraGoal) return;
    animatingGoalRef.current = {
      pos: new THREE.Vector3(...cameraGoal.pos),
      target: new THREE.Vector3(...cameraGoal.target),
      active: true,
    };
  }, [cameraGoal]);

  useFrame((state, delta) => {
    if (autoRotate && bodyGroupRef.current) {
      bodyGroupRef.current.rotation.y += delta * 0.28;
    }

    if (pulseRef.current) {
      const t = (Math.sin(state.clock.elapsedTime * 2.8) + 1) * 0.5;
      const s = 0.8 + t * 0.45;
      pulseRef.current.scale.setScalar(s);
    }

    const goal = animatingGoalRef.current;
    if (goal.active) {
      camera.position.lerp(goal.pos, Math.min(1, delta * 5.2));
      if (controlsRef?.current) {
        controlsRef.current.target.lerp(goal.target, Math.min(1, delta * 5.2));
        controlsRef.current.update();
      }
      if (camera.position.distanceTo(goal.pos) < 0.025) {
        goal.active = false;
      }
    }
  });

  const handleMeshClick = (meshName: string) => {
    const match = ANATOMY_STRUCTURES.find((s) =>
      s.meshNames.some((m) => m.toLowerCase() === meshName.toLowerCase())
    );
    if (match && onSelectStructure) {
      onSelectStructure(match);
    }
  };

  const handleMeshHover = (meshName: string | null) => {
    if (!onHoverMesh) return;
    if (!meshName) {
      onHoverMesh(null);
      return;
    }
    const match = ANATOMY_STRUCTURES.find((s) =>
      s.meshNames.some((m) => m.toLowerCase() === meshName.toLowerCase())
    );
    onHoverMesh(match ? match.name : meshName.replace(/_/g, ' '));
  };

  const highlightedMeshes = selectedStructure ? selectedStructure.meshNames : [];
  const isolatedMeshes = isolateSelected && selectedStructure ? selectedStructure.meshNames : null;

  return (
    <group ref={bodyGroupRef}>
      <GLBModelViewer
        modelId="human_master"
        visibleLayers={visibleLayers}
        highlightedMeshNames={highlightedMeshes}
        isolatedMeshNames={isolatedMeshes}
        xrayMode={xrayMode}
        bodyOpacity={bodyOpacity}
        onMeshClick={handleMeshClick}
        onMeshHover={handleMeshHover}
        onLoadProgress={onLoadProgress}
        onLoadError={onLoadError}
      />

      {/* Live cardiac holographic beacon inside chest when circulatory layer is visible */}
      {visibleLayers.circulatory && !isolateSelected && (
        <mesh ref={pulseRef} position={[0.025, 0.34, 0.05]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshBasicMaterial color="#f43f5e" transparent opacity={0.45} />
        </mesh>
      )}

      {/* Interactive Anatomical Hotspots */}
      {showHotspots &&
        !isolateSelected &&
        ANATOMY_STRUCTURES.filter(
          (s) => s.modelId !== 'cell_eukaryotic' && visibleLayers[s.layerId]
        ).map((s) => {
          const isSelected = selectedStructure?.id === s.id;
          // human_master has defaultPosition [0, -0.95, 0]
          const hx = s.hotspot[0];
          const hy = s.hotspot[1] - 0.95;
          const hz = s.hotspot[2];
          return (
            <Html key={s.id} position={[hx, hy, hz]} center distanceFactor={2.6} zIndexRange={[10, 0]}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStructure?.(s);
                }}
                className={`group flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium whitespace-nowrap transition-all shadow-lg border ${
                  isSelected
                    ? 'bg-cyan-400 text-slate-950 border-white scale-110'
                    : 'bg-lab-950/85 text-cyan-200 border-cyan-400/50 hover:bg-cyan-500/30 hover:border-cyan-200'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isSelected ? 'bg-slate-950' : 'bg-cyan-400 animate-pulse'
                  }`}
                />
                <span>{s.name.split(' (')[0]}</span>
              </button>
            </Html>
          );
        })}
    </group>
  );
};
