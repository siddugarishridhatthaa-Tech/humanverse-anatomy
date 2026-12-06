import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { LabId } from '../../types/anatomy';
import { GLBModelViewer } from './GLBModelViewer';

interface LabSceneProps {
  labId: LabId;
  selectedMesh?: string | null;
  onSelectMesh?: (mesh: string) => void;
  heartBpm?: number;
  xrayMode?: boolean;
  fireSignalId?: number;
  dnaUnzip?: boolean;
  microSpecimen?: 'blood' | 'neuron' | 'muscle' | 'epithelial';
  onLoadProgress?: (pct: number) => void;
}

export const LabScenes3D: React.FC<LabSceneProps> = ({
  labId,
  selectedMesh,
  onSelectMesh,
  heartBpm = 72,
  xrayMode = false,
  fireSignalId = 0,
  dnaUnzip = false,
  microSpecimen = 'blood',
  onLoadProgress,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const pulseOrbRef = useRef<THREE.Mesh>(null);
  const flowGroupRef = useRef<THREE.Group>(null);
  const signalStartRef = useRef<number>(-10);
  const prevSignalIdRef = useRef<number>(fireSignalId);

  if (prevSignalIdRef.current !== fireSignalId) {
    prevSignalIdRef.current = fireSignalId;
    signalStartRef.current = performance.now() / 1000;
  }

  const flowOffsets = useMemo(
    () => Array.from({ length: 14 }, (_, i) => (i / 14) * 2.4 - 1.2),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (labId === 'heart' && groupRef.current) {
      const freq = (heartBpm / 60) * Math.PI * 2;
      const beat = Math.pow(Math.max(0, Math.sin(t * freq)), 4) * 0.08;
      groupRef.current.scale.setScalar(1 + beat);
    } else if ((labId === 'brain' || labId === 'dna' || labId === 'cell') && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.22;
    }

    // Action Potential traveling orb along neuron axon
    if (labId === 'nerve' && pulseOrbRef.current) {
      const elapsed = performance.now() / 1000 - signalStartRef.current;
      const cycle = elapsed < 2.2 ? elapsed / 2.2 : (t * 0.45) % 1;
      const x = -1.2 + cycle * 3.45;
      const y = Math.sin(cycle * Math.PI * 2) * 0.04;
      pulseOrbRef.current.position.set(x, y, 0.05);
      pulseOrbRef.current.scale.setScalar(0.9 + Math.sin(t * 16) * 0.2);
    }

    // Flowing blood elements in Blood Vessel Lab
    if (labId === 'blood-vessel' && flowGroupRef.current) {
      flowGroupRef.current.children.forEach((child, idx) => {
        child.position.x += delta * (0.65 + (idx % 3) * 0.18);
        if (child.position.x > 1.35) child.position.x = -1.35;
        child.rotation.z += delta * 0.8;
      });
    }
  });

  if (labId === 'brain') {
    return (
      <group ref={groupRef}>
        <GLBModelViewer
          modelId="brain_detailed"
          highlightedMeshNames={selectedMesh ? [selectedMesh] : []}
          xrayMode={xrayMode}
          onMeshClick={onSelectMesh}
          onLoadProgress={onLoadProgress}
        />
        <mesh position={[0, 0.25, 0.2]}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshBasicMaterial color="#00f0ff" transparent opacity={0.7} />
        </mesh>
      </group>
    );
  }

  if (labId === 'heart') {
    return (
      <group ref={groupRef}>
        <GLBModelViewer
          modelId="heart_detailed"
          highlightedMeshNames={selectedMesh ? [selectedMesh] : []}
          xrayMode={xrayMode}
          onMeshClick={onSelectMesh}
          onLoadProgress={onLoadProgress}
        />
      </group>
    );
  }

  if (labId === 'blood-vessel') {
    return (
      <group>
        <GLBModelViewer
          modelId="blood_vessel_lab"
          xrayMode={xrayMode}
          onMeshClick={onSelectMesh}
          onLoadProgress={onLoadProgress}
        />
        <group ref={flowGroupRef}>
          {flowOffsets.map((x, idx) => (
            <mesh
              key={idx}
              position={[x, ((idx % 5) - 2) * 0.14, ((idx % 3) - 1) * 0.18]}
              scale={idx % 6 === 0 ? [1.2, 1.2, 1.2] : [1, 0.45, 1]}
            >
              <sphereGeometry args={[idx % 6 === 0 ? 0.085 : 0.065, 12, 10]} />
              <meshStandardMaterial
                color={idx % 6 === 0 ? '#e0f2fe' : idx % 5 === 0 ? '#fbbf24' : '#e11d48'}
                roughness={0.35}
              />
            </mesh>
          ))}
        </group>
      </group>
    );
  }

  if (labId === 'nerve') {
    return (
      <group>
        <GLBModelViewer
          modelId="neuron_detailed"
          highlightedMeshNames={selectedMesh ? [selectedMesh] : []}
          xrayMode={xrayMode}
          onMeshClick={onSelectMesh}
          onLoadProgress={onLoadProgress}
        />
        <mesh ref={pulseOrbRef} position={[-0.8, 0, 0.05]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshBasicMaterial color="#00f0ff" />
        </mesh>
      </group>
    );
  }

  if (labId === 'cell') {
    return (
      <group ref={groupRef}>
        <GLBModelViewer
          modelId="cell_eukaryotic"
          highlightedMeshNames={selectedMesh ? [selectedMesh] : []}
          xrayMode={xrayMode}
          onMeshClick={onSelectMesh}
          onLoadProgress={onLoadProgress}
        />
      </group>
    );
  }

  if (labId === 'dna') {
    return (
      <group ref={groupRef}>
        <group position={[dnaUnzip ? -0.22 : 0, 0, 0]}>
          <GLBModelViewer
            modelId="dna_helix"
            xrayMode={xrayMode}
            onMeshClick={onSelectMesh}
            onLoadProgress={onLoadProgress}
          />
        </group>
        {dnaUnzip && (
          <group position={[0.25, 0, 0]} rotation={[0, 0.4, 0]}>
            <GLBModelViewer modelId="dna_helix" xrayMode />
          </group>
        )}
      </group>
    );
  }

  // Microscopic World — switches between histology GLB specimens
  const modelMap = {
    blood: 'blood_vessel_lab',
    neuron: 'neuron_detailed',
    muscle: 'muscles_full',
    epithelial: 'skin_cross_section',
  } as const;

  return (
    <group>
      <GLBModelViewer
        modelId={modelMap[microSpecimen]}
        scale={microSpecimen === 'muscle' ? 1.5 : 1.0}
        position={microSpecimen === 'muscle' ? [0, -1.2, 0] : [0, 0, 0]}
        xrayMode={xrayMode}
        onLoadProgress={onLoadProgress}
      />
    </group>
  );
};
