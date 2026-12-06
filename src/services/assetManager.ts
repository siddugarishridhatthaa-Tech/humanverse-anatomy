import { AssetManifest, AssetManifestEntry } from '../types/anatomy';

let cachedManifest: AssetManifest | null = null;
const customAssetOverrides = new Map<string, { url: string; fileName: string }>();
const listeners = new Set<() => void>();

export function subscribeAssetOverrides(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export async function loadAssetManifest(): Promise<AssetManifest> {
  if (cachedManifest) return cachedManifest;
  const res = await fetch('/models/manifest.json');
  if (!res.ok) {
    throw new Error(`Failed to load 3D asset manifest (${res.status})`);
  }
  cachedManifest = (await res.json()) as AssetManifest;
  return cachedManifest;
}

export function getCachedManifest(): AssetManifest | null {
  return cachedManifest;
}

export function resolveModelPath(modelId: string, manifest?: AssetManifest | null): {
  url: string;
  entry: AssetManifestEntry | null;
  isCustomOverride: boolean;
  overrideFileName?: string;
} {
  const activeManifest = manifest || cachedManifest;
  const entry = activeManifest?.assets?.[modelId] || null;
  const override = customAssetOverrides.get(modelId);
  if (override) {
    return {
      url: override.url,
      entry,
      isCustomOverride: true,
      overrideFileName: override.fileName,
    };
  }
  return {
    url: entry?.path || `/models/human/human_master.glb`,
    entry,
    isCustomOverride: false,
  };
}

export function setCustomAssetOverride(modelId: string, file: File): string {
  const prev = customAssetOverrides.get(modelId);
  if (prev) URL.revokeObjectURL(prev.url);
  const url = URL.createObjectURL(file);
  customAssetOverrides.set(modelId, { url, fileName: file.name });
  listeners.forEach((fn) => fn());
  return url;
}

export function clearCustomAssetOverride(modelId: string): void {
  const prev = customAssetOverrides.get(modelId);
  if (prev) URL.revokeObjectURL(prev.url);
  customAssetOverrides.delete(modelId);
  listeners.forEach((fn) => fn());
}

export function getCustomAssetOverride(modelId: string) {
  return customAssetOverrides.get(modelId) || null;
}

export function getLayerForMeshName(meshName: string): string {
  const n = meshName.toLowerCase();
  if (n.includes('skin')) return 'skin';
  if (n.includes('skeleton') || n.includes('skull') || n.includes('femur') || n.includes('rib')) return 'skeleton';
  if (n.includes('muscle')) return 'muscles';
  if (n.includes('brain') || n.includes('nervous') || n.includes('neuron')) return 'nervous';
  if (n.includes('heart') || n.includes('vessel') || n.includes('blood')) return 'circulatory';
  if (n.includes('lung') || n.includes('trachea') || n.includes('diaphragm')) return 'respiratory';
  if (n.includes('stomach') || n.includes('liver') || n.includes('intestine') || n.includes('pancreas') || n.includes('esophagus')) return 'digestive';
  if (n.includes('kidney') || n.includes('ureter') || n.includes('bladder')) return 'urinary';
  if (n.includes('endocrine') || n.includes('thyroid') || n.includes('pituitary') || n.includes('adrenal')) return 'endocrine';
  if (n.includes('repro')) return 'reproductive';
  if (n.includes('lymph') || n.includes('spleen') || n.includes('thymus')) return 'lymphatic';
  return 'skeleton';
}
