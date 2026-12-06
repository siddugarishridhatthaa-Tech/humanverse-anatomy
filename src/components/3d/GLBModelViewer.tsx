import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { ThreeEvent } from '@react-three/fiber';
import {
  getLayerForMeshName,
  loadAssetManifest,
  resolveModelPath,
  subscribeAssetOverrides,
} from '../../services/assetManager';
import { AssetManifest, LayerId } from '../../types/anatomy';

interface GLBModelViewerProps {
  modelId: string;
  visibleLayers?: Record<LayerId, boolean>;
  highlightedMeshNames?: string[];
  isolatedMeshNames?: string[] | null;
  xrayMode?: boolean;
  bodyOpacity?: number;
  scale?: number;
  position?: [number, number, number];
  onMeshClick?: (meshName: string) => void;
  onMeshHover?: (meshName: string | null) => void;
  onLoadProgress?: (pct: number) => void;
  onLoadError?: (err: string | null) => void;
}

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');

export const GLBModelViewer: React.FC<GLBModelViewerProps> = ({
  modelId,
  visibleLayers,
  highlightedMeshNames = [],
  isolatedMeshNames = null,
  xrayMode = false,
  bodyOpacity = 1,
  scale,
  position,
  onMeshClick,
  onMeshHover,
  onLoadProgress,
  onLoadError,
}) => {
  const [manifest, setManifest] = useState<AssetManifest | null>(null);
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [hoveredMesh, setHoveredMesh] = useState<string | null>(null);
  const [overrideTick, setOverrideTick] = useState(0);

  useEffect(() => {
    loadAssetManifest().then(setManifest).catch(() => undefined);
    return subscribeAssetOverrides(() => setOverrideTick((t) => t + 1));
  }, []);

  const resolved = useMemo(
    () => resolveModelPath(modelId, manifest),
    [modelId, manifest, overrideTick]
  );

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    onLoadProgress?.(12);
    onLoadError?.(null);

    loader.load(
      resolved.url,
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene.clone(true);
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
            mesh.userData.originalMaterial = mat;
            mesh.userData.originalOpacity = mat.opacity ?? 1;
            mesh.userData.originalTransparent = mat.transparent ?? false;
            mesh.userData.originalColor = mat.color.clone();
            mesh.userData.originalEmissive = mat.emissive ? mat.emissive.clone() : new THREE.Color(0x000000);
            mesh.material = mat;
          }
        });
        setScene(root);
        onLoadProgress?.(100);
      },
      (evt) => {
        if (cancelled || !evt.total) return;
        onLoadProgress?.(Math.min(95, Math.round((evt.loaded / evt.total) * 100)));
      },
      (err) => {
        if (cancelled) return;
        console.error('GLB load error:', err);
        onLoadError?.(`Unable to load ${resolved.url}. Verify asset exists in public/models/.`);
        onLoadProgress?.(100);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [resolved.url]);

  // Apply visibility, isolation, X-Ray, opacity, and hover/selection highlights
  useEffect(() => {
    if (!scene) return;
    const hlSet = new Set(highlightedMeshNames.map((s) => s.toLowerCase()));
    const isoSet = isolatedMeshNames ? new Set(isolatedMeshNames.map((s) => s.toLowerCase())) : null;

    scene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const nameLower = mesh.name.toLowerCase();
      const layer = getLayerForMeshName(mesh.name) as LayerId;

      const layerVisible = visibleLayers ? visibleLayers[layer] !== false : true;
      const isolatedVisible = isoSet ? isoSet.has(nameLower) : true;
      mesh.visible = layerVisible && isolatedVisible;

      const mat = mesh.material as THREE.MeshStandardMaterial;
      const origColor = mesh.userData.originalColor as THREE.Color | undefined;
      const origEmissive = mesh.userData.originalEmissive as THREE.Color | undefined;
      const origOpacity = (mesh.userData.originalOpacity as number) ?? 1;
      const origTrans = Boolean(mesh.userData.originalTransparent);

      const isHighlighted = hlSet.has(nameLower);
      const isHovered = hoveredMesh?.toLowerCase() === nameLower;

      if (xrayMode) {
        mat.wireframe = layer === 'skin';
        mat.transparent = true;
        mat.opacity = isHighlighted ? 0.95 : layer === 'skin' ? 0.16 : 0.42;
        mat.color.set(isHighlighted ? '#00f0ff' : '#38bdf8');
        mat.emissive.set(isHighlighted ? '#00f0ff' : '#0ea5e9');
        mat.emissiveIntensity = isHighlighted ? 0.75 : 0.25;
      } else {
        mat.wireframe = false;
        if (origColor) mat.color.copy(origColor);
        if (origEmissive) mat.emissive.copy(origEmissive);

        const targetOpacity = origOpacity * bodyOpacity;
        mat.transparent = origTrans || targetOpacity < 0.99;
        mat.opacity = targetOpacity;

        if (isHighlighted) {
          mat.emissive.set('#00f0ff');
          mat.emissiveIntensity = 0.65;
          mat.opacity = Math.max(mat.opacity, 0.92);
        } else if (isHovered) {
          mat.emissive.set('#38bdf8');
          mat.emissiveIntensity = 0.4;
        } else {
          mat.emissiveIntensity = origEmissive && origEmissive.getHex() !== 0 ? 0.4 : 0;
        }
      }
      mat.needsUpdate = true;
    });
  }, [scene, visibleLayers, highlightedMeshNames, isolatedMeshNames, xrayMode, bodyOpacity, hoveredMesh]);

  if (!scene) return null;

  const finalScale = scale ?? resolved.entry?.defaultScale ?? 1;
  const finalPos = position ?? resolved.entry?.defaultPosition ?? [0, 0, 0];

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!onMeshClick) return;
    e.stopPropagation();
    const meshName = e.object?.name;
    if (meshName) onMeshClick(meshName);
  };

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const meshName = e.object?.name || null;
    setHoveredMesh(meshName);
    onMeshHover?.(meshName);
    document.body.style.cursor = 'pointer';
  };

  const handleOut = () => {
    setHoveredMesh(null);
    onMeshHover?.(null);
    document.body.style.cursor = 'auto';
  };

  return (
    <group scale={finalScale} position={finalPos}>
      <primitive
        object={scene}
        onClick={handleClick}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
      />
    </group>
  );
};
