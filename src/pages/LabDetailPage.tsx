import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Zap, ScanLine, HeartPulse, Dna, Microscope, Sparkles } from 'lucide-react';
import { AnatomyCanvas, CanvasLoadingOverlay } from '../components/3d/AnatomyCanvas';
import { LabScenes3D } from '../components/3d/LabScenes3D';
import { GlowButton, HoloCard } from '../components/ui/Primitives';
import { useLearning } from '../context/LearningContext';
import { LAB_MAP, LAB_MODULES } from '../data/labsData';
import { LabId } from '../types/anatomy';

export const LabDetailPage: React.FC = () => {
  const { labId } = useParams<{ labId: string }>();
  const { mode, markMissionEvent, setTutorOpen, setTutorContext } = useLearning();
  const lab = LAB_MAP[(labId as LabId) || 'brain'] || LAB_MODULES[0];

  const [loadProgress, setLoadProgress] = useState(0);
  const [selectedMesh, setSelectedMesh] = useState<string | null>(
    lab.focusStructures[0]?.meshName || null
  );
  const [exploredBrainLobes, setExploredBrainLobes] = useState<string[]>([]);
  const [xrayMode, setXrayMode] = useState(false);
  const [heartBpm, setHeartBpm] = useState(72);
  const [fireSignalId, setFireSignalId] = useState(0);
  const [dnaUnzip, setDnaUnzip] = useState(false);
  const [microSpecimen, setMicroSpecimen] = useState<'blood' | 'neuron' | 'muscle' | 'epithelial'>('blood');

  useEffect(() => {
    setTutorContext(`${lab.name} (${lab.subtitle})`);
    setSelectedMesh(lab.focusStructures[0]?.meshName || null);
  }, [lab.id, lab.name, lab.subtitle, setTutorContext]);

  const handleSelectStructure = (meshName?: string) => {
    if (!meshName) return;
    setSelectedMesh(meshName);
    if (lab.id === 'brain' && meshName.includes('lobe')) {
      setExploredBrainLobes((prev) => {
        if (prev.includes(meshName)) return prev;
        const next = [...prev, meshName];
        markMissionEvent('brain_lobes', next.length);
        return next;
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/labs" className="inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All 7 Labs
          </Link>
          <h1 className="font-display text-3xl font-bold text-white">{lab.name}</h1>
          <p className="text-sm text-slate-300">{lab.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <GlowButton
            variant="ghost"
            size="sm"
            onClick={() => setXrayMode((x) => !x)}
          >
            <ScanLine className="h-3.5 w-3.5" /> {xrayMode ? 'Standard View' : 'X-Ray Scanner'}
          </GlowButton>
          <GlowButton
            size="sm"
            onClick={() => {
              setTutorContext(lab.name);
              setTutorOpen(true);
            }}
          >
            <Sparkles className="h-3.5 w-3.5" /> Ask AI Tutor
          </GlowButton>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* 3D LAB WORKBENCH */}
        <div className="lg:col-span-7 relative h-[500px] rounded-2xl border border-cyan-500/30 bg-lab-950 overflow-hidden shadow-holo">
          <CanvasLoadingOverlay progress={loadProgress} label={`Calibrating ${lab.name} 3D GLB...`} />
          <AnatomyCanvas
            cameraPosition={lab.id === 'nerve' ? [0.4, 0.3, 4.2] : [0.2, 0.3, 3.2]}
            controlsTarget={[0, 0, 0]}
            showGridRing={false}
          >
            <LabScenes3D
              labId={lab.id}
              selectedMesh={selectedMesh}
              onSelectMesh={handleSelectStructure}
              heartBpm={heartBpm}
              xrayMode={xrayMode}
              fireSignalId={fireSignalId}
              dnaUnzip={dnaUnzip}
              microSpecimen={microSpecimen}
              onLoadProgress={setLoadProgress}
            />
          </AnatomyCanvas>

          {/* Interactive Lab-Specific Controls */}
          <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-lab-950/90 border border-cyan-500/30 px-4 py-2.5 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-slate-300">{lab.controlsHint}</span>

            {lab.id === 'heart' && (
              <div className="flex items-center gap-3 text-xs">
                <HeartPulse className="h-4 w-4 text-rose-400 animate-pulse" />
                <span className="font-mono text-rose-300">{heartBpm} BPM</span>
                <input
                  type="range"
                  min={45}
                  max={150}
                  value={heartBpm}
                  onChange={(e) => {
                    setHeartBpm(Number(e.target.value));
                    markMissionEvent('blood_trace', 1);
                  }}
                  className="w-28 accent-rose-400"
                />
              </div>
            )}

            {lab.id === 'nerve' && (
              <GlowButton
                size="sm"
                onClick={() => {
                  setFireSignalId((n) => n + 1);
                  markMissionEvent('nerves_identified', 2);
                }}
              >
                <Zap className="h-3.5 w-3.5" /> Fire Action Potential
              </GlowButton>
            )}

            {lab.id === 'dna' && (
              <GlowButton size="sm" onClick={() => setDnaUnzip((u) => !u)}>
                <Dna className="h-3.5 w-3.5" /> {dnaUnzip ? 'Re-zip Helix' : 'Unzip for Replication'}
              </GlowButton>
            )}

            {lab.id === 'microscopic' && (
              <div className="flex flex-wrap gap-1.5">
                {(['blood', 'neuron', 'muscle', 'epithelial'] as const).map((spec) => (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => setMicroSpecimen(spec)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] capitalize border ${
                      microSpecimen === spec
                        ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                  >
                    <Microscope className="h-3 w-3" /> {spec}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* LAB KNOWLEDGE & SELECTOR */}
        <HoloCard className="lg:col-span-5 p-5 space-y-4 overflow-y-auto max-h-[500px]">
          <div>
            <div className="text-xs font-mono uppercase text-cyan-300 mb-1">
              Laboratory Briefing ({mode} mode)
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{lab.description[mode]}</p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-white">Interactive Structures (Click to Highlight)</div>
            {lab.focusStructures.map((st) => {
              const active = st.meshName && selectedMesh === st.meshName;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectStructure(st.meshName)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    active
                      ? 'bg-cyan-500/15 border-cyan-400/50 text-white'
                      : 'bg-slate-900/75 border-slate-800 text-slate-200 hover:border-slate-600'
                  }`}
                >
                  <div className="text-xs font-semibold text-cyan-300">{st.name}</div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{st.summary[mode]}</p>
                </button>
              );
            })}
          </div>

          {lab.id === 'brain' && (
            <div className="rounded-xl bg-purple-950/35 border border-purple-400/30 p-3 text-xs text-purple-200">
              Mission 4 Progress: <strong>{exploredBrainLobes.length}/4</strong> cerebral lobes scanned in this session.
            </div>
          )}

          <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800">
            Reference: {lab.reference}
          </div>
        </HoloCard>
      </div>
    </div>
  );
};
