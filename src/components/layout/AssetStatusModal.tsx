import React, { useEffect, useState } from 'react';
import { X, Upload, CheckCircle2, Box, RotateCcw, FileCode } from 'lucide-react';
import { useLearning } from '../../context/LearningContext';
import {
  clearCustomAssetOverride,
  getCustomAssetOverride,
  loadAssetManifest,
  setCustomAssetOverride,
  subscribeAssetOverrides,
} from '../../services/assetManager';
import { AssetManifest } from '../../types/anatomy';

export const AssetStatusModal: React.FC = () => {
  const { isAssetModalOpen, setAssetModalOpen } = useLearning();
  const [manifest, setManifest] = useState<AssetManifest | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!isAssetModalOpen) return;
    loadAssetManifest().then(setManifest).catch(console.error);
    return subscribeAssetOverrides(() => setTick((t) => t + 1));
  }, [isAssetModalOpen]);

  if (!isAssetModalOpen) return null;

  const entries = manifest ? Object.values(manifest.assets) : [];

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[88vh] glass-panel holo-border rounded-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between border-b border-cyan-500/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Box className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-base font-bold text-white">
                3D Anatomical GLB Asset Management System
              </h2>
              <p className="text-xs text-slate-400">
                Manifest: <code className="text-cyan-300">public/models/manifest.json</code> • Test drop-in production GLB replacements live
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAssetModalOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          <div className="rounded-xl bg-cyan-500/10 border border-cyan-400/30 p-3.5 text-xs text-cyan-100 space-y-1">
            <div className="font-semibold flex items-center gap-1.5">
              <FileCode className="h-4 w-4 text-cyan-300" />
              Asset Status & Production Replacement Workflow
            </div>
            <p className="text-slate-300">
              All {entries.length} anatomical slots ship with valid multi-mesh sculpted sample <code>.glb</code> models in{' '}
              <code>public/models/*</code> so every 3D layer, hotspot, and lab runs out of the box. To upgrade any slot to a high-poly medical scan (e.g., Z-Anatomy or BodyParts3D CC-BY-SA), upload a <code>.glb</code> below to preview immediately or overwrite the target path in <code>public/models/</code>.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {entries.map((entry) => {
              const override = getCustomAssetOverride(entry.id);
              return (
                <div
                  key={entry.id}
                  className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-white">{entry.title}</div>
                      <div className="text-[11px] font-mono text-cyan-300/90">{entry.path}</div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        override
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : entry.assetStatus === 'production-glb'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-400/40'
                          : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
                      }`}
                    >
                      {override ? 'Custom GLB Active' : entry.assetStatus === 'production-glb' ? 'Production GLB' : 'Sample Sculpted GLB'}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400">
                    Meshes: {entry.meshParts.length} • Recommended: {entry.sourceRecommendation}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 text-[11px] text-slate-200">
                      <Upload className="h-3.5 w-3.5 text-cyan-400" />
                      <span>{override ? `Loaded: ${override.fileName}` : 'Test Replacement .GLB'}</span>
                      <input
                        type="file"
                        accept=".glb,.gltf"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setCustomAssetOverride(entry.id, file);
                        }}
                      />
                    </label>

                    {override ? (
                      <button
                        type="button"
                        onClick={() => clearCustomAssetOverride(entry.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-rose-300 hover:text-rose-200"
                      >
                        <RotateCcw className="h-3 w-3" /> Reset
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
