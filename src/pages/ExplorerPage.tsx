import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  Bookmark,
  BookmarkCheck,
  Download,
  Compass,
  ScanLine,
  Focus,
  ArrowLeftRight,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { AnatomyCanvas, CanvasLoadingOverlay } from '../components/3d/AnatomyCanvas';
import { CAMERA_PRESETS, CameraViewPreset, HumanBodyScene } from '../components/3d/HumanBodyScene';
import { AnatomicalIllustration } from '../components/diagrams/AnatomicalIllustration';
import { GlowButton, HoloCard } from '../components/ui/Primitives';
import { useLearning } from '../context/LearningContext';
import { ANATOMY_STRUCTURES, STRUCTURE_MAP } from '../data/structuresData';
import { SYSTEM_MAP } from '../data/systemsData';
import { speakText } from '../services/speechService';
import { AnatomyStructure, LayerId } from '../types/anatomy';

const LAYER_CONFIG: { id: LayerId; label: string; color: string }[] = [
  { id: 'skin', label: '1. Skin', color: '#38bdf8' },
  { id: 'skeleton', label: '2. Skeleton', color: '#e2e8f0' },
  { id: 'muscles', label: '3. Muscles', color: '#f43f5e' },
  { id: 'nervous', label: '4. Nervous System', color: '#00f0ff' },
  { id: 'circulatory', label: '5. Circulatory System', color: '#ef4444' },
  { id: 'respiratory', label: '6. Respiratory System', color: '#38bdf8' },
  { id: 'digestive', label: '7. Digestive System', color: '#f59e0b' },
  { id: 'urinary', label: '8. Urinary System', color: '#eab308' },
  { id: 'endocrine', label: '9. Endocrine System', color: '#14b8a6' },
  { id: 'reproductive', label: '10. Reproductive System', color: '#ec4899' },
  { id: 'lymphatic', label: '11. Lymphatic System', color: '#10b981' },
];

const GUIDED_TOUR_IDS = [
  'brain-cerebrum',
  'heart',
  'lungs-trachea-diaphragm',
  'stomach',
  'kidneys-bladder',
  'femur',
];

export const ExplorerPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    mode,
    profile,
    markStructureExplored,
    toggleBookmark,
    addSearchHistory,
    setTutorOpen,
    setTutorContext,
    setAssetModalOpen,
  } = useLearning();

  const viewportRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const [visibleLayers, setVisibleLayers] = useState<Record<LayerId, boolean>>({
    skin: true,
    skeleton: true,
    muscles: false,
    nervous: true,
    circulatory: true,
    respiratory: true,
    digestive: true,
    urinary: true,
    endocrine: true,
    reproductive: true,
    lymphatic: true,
  });

  const [selectedStructure, setSelectedStructure] = useState<AnatomyStructure>(STRUCTURE_MAP['heart']);
  const [compareStructureId, setCompareStructureId] = useState<string>('lungs-trachea-diaphragm');
  const [showCompare, setShowCompare] = useState(false);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [xrayMode, setXrayMode] = useState(false);
  const [bodyOpacity, setBodyOpacity] = useState(1);
  const [showHotspots, setShowHotspots] = useState(true);
  const [localSearch, setLocalSearch] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [cameraGoal, setCameraGoal] = useState<{
    pos: [number, number, number];
    target: [number, number, number];
    id: number;
  } | null>(null);

  const selectAndFocus = (structure: AnatomyStructure) => {
    setSelectedStructure(structure);
    markStructureExplored(structure.id);
    setTutorContext(structure.name);
    setVisibleLayers((prev) => ({ ...prev, [structure.layerId]: true }));
    setCameraGoal({
      pos: [
        structure.cameraPosition[0],
        structure.cameraPosition[1] - 0.95,
        structure.cameraPosition[2],
      ],
      target: [
        structure.cameraTarget[0],
        structure.cameraTarget[1] - 0.95,
        structure.cameraTarget[2],
      ],
      id: Date.now(),
    });
  };

  // Handle ?structure= query param from Universal Search
  useEffect(() => {
    const sid = searchParams.get('structure');
    if (sid && STRUCTURE_MAP[sid]) {
      selectAndFocus(STRUCTURE_MAP[sid]);
    }
  }, [searchParams]);

  const filteredSearch = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    if (!q) return [];
    return ANATOMY_STRUCTURES.filter(
      (s) =>
        s.modelId !== 'cell_eukaryotic' &&
        (s.name.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q) ||
          s.systemId.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [localSearch]);

  const setViewPreset = (preset: CameraViewPreset) => {
    const p = CAMERA_PRESETS[preset];
    setCameraGoal({ pos: p.pos, target: p.target, id: Date.now() });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && viewportRef.current) {
      viewportRef.current.requestFullscreen?.().catch(() => undefined);
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
      setIsFullscreen(false);
    }
  };

  const startOrStepTour = (nextIdx: number) => {
    const idx = (nextIdx + GUIDED_TOUR_IDS.length) % GUIDED_TOUR_IDS.length;
    setTourIndex(idx);
    const struct = STRUCTURE_MAP[GUIDED_TOUR_IDS[idx]];
    if (struct) {
      setVisibleLayers((prev) => ({ ...prev, skin: false, [struct.layerId]: true }));
      selectAndFocus(struct);
    }
  };

  const downloadNotes = () => {
    const content = [
      `HUMANVERSE ANATOMY STUDY SHEET — ${selectedStructure.name}`,
      selectedStructure.latinName ? `Latin Name: ${selectedStructure.latinName}` : '',
      `System: ${SYSTEM_MAP[selectedStructure.systemId]?.name}`,
      `Location: ${selectedStructure.location}`,
      `\n[${mode.toUpperCase()} MODE FUNCTIONS]\n${selectedStructure.functions[mode]}`,
      `\n[INTERNAL STRUCTURE]\n${selectedStructure.internalStructure[mode]}`,
      `\n[NORMAL ANATOMICAL VARIATION]\n${selectedStructure.normalVariation}`,
      `\n[KEY FACTS]\n- ${selectedStructure.interestingFacts.join('\n- ')}`,
      `\nReferences: ${selectedStructure.referenceSources.join(', ')}`,
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `humanverse-${selectedStructure.id}-notes.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isBookmarked = profile.bookmarkedIds.includes(selectedStructure.id);
  const compareTarget = STRUCTURE_MAP[compareStructureId] || ANATOMY_STRUCTURES[0];

  return (
    <div ref={viewportRef} className="mx-auto max-w-[1600px] px-4 py-4 space-y-4">
      {/* Top Explorer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            Master 3D Human Body Explorer
            <span className="rounded-full bg-cyan-500/15 border border-cyan-400/30 px-2.5 py-0.5 text-[11px] font-mono text-cyan-300">
              11 Layers • GLB Engine
            </span>
          </h1>
          <p className="text-xs text-slate-400">
            Drag to rotate 360° • Scroll to zoom • Right-drag to pan • Click any organ or hotspot to inspect
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <div className="flex items-center gap-2 rounded-xl bg-lab-900 border border-cyan-500/30 px-3 py-1.5">
              <Search className="h-3.5 w-3.5 text-cyan-400" />
              <input
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Locate structure (e.g. Femur)..."
                className="w-44 sm:w-56 bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none"
              />
            </div>
            {filteredSearch.length > 0 && (
              <div className="absolute right-0 mt-1 w-72 z-30 rounded-xl bg-lab-900 border border-cyan-400/40 shadow-2xl p-1.5 space-y-1">
                {filteredSearch.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      addSearchHistory(s.name);
                      setLocalSearch('');
                      setSearchParams({ structure: s.id });
                      selectAndFocus(s);
                    }}
                    className="w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-200 hover:bg-cyan-500/20 flex items-center justify-between"
                  >
                    <span>{s.name}</span>
                    <span className="text-[10px] text-cyan-300 uppercase">{s.layerId}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <GlowButton variant="secondary" size="sm" onClick={() => startOrStepTour(tourIndex === null ? 0 : tourIndex + 1)}>
            <Compass className="h-3.5 w-3.5" />
            {tourIndex === null ? 'Guided 3D Tour' : `Tour ${tourIndex + 1}/${GUIDED_TOUR_IDS.length}`}
          </GlowButton>

          <GlowButton variant="ghost" size="sm" onClick={() => setAssetModalOpen(true)}>
            GLB Manifest
          </GlowButton>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="rounded-xl bg-slate-900 border border-slate-700 p-2 text-slate-300 hover:text-white hover:border-cyan-400/50"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Main 3-Column Lab Workspace */}
      <div className="grid lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT: 11 Anatomical Layer Controls & Vision Modes */}
        <HoloCard className="lg:col-span-3 p-4 space-y-4 overflow-y-auto max-h-[760px]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Anatomical Layers
            </h2>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() =>
                  setVisibleLayers(
                    Object.fromEntries(LAYER_CONFIG.map((l) => [l.id, true])) as Record<LayerId, boolean>
                  )
                }
                className="text-[10px] text-cyan-300 hover:underline"
              >
                All
              </button>
              <span className="text-slate-600">/</span>
              <button
                type="button"
                onClick={() =>
                  setVisibleLayers((prev) => ({
                    ...Object.fromEntries(LAYER_CONFIG.map((l) => [l.id, false])),
                    skeleton: true,
                    circulatory: true,
                    nervous: true,
                  }) as Record<LayerId, boolean>)
                }
                className="text-[10px] text-purple-300 hover:underline"
              >
                Core
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {LAYER_CONFIG.map((layer) => {
              const active = visibleLayers[layer.id];
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setVisibleLayers((prev) => ({ ...prev, [layer.id]: !prev[layer.id] }))}
                  className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition border ${
                    active
                      ? 'bg-cyan-500/12 border-cyan-400/40 text-white'
                      : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: layer.color, opacity: active ? 1 : 0.3 }}
                    />
                    {layer.label}
                  </span>
                  {active ? <Eye className="h-3.5 w-3.5 text-cyan-300" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-800 pt-3 space-y-3">
            <div className="text-xs font-semibold text-slate-200">Lab Vision & Isolation</div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setXrayMode((v) => !v)}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs border transition ${
                  xrayMode
                    ? 'bg-cyan-500/25 border-cyan-300 text-cyan-100'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                <ScanLine className="h-3.5 w-3.5" /> X-Ray Vision
              </button>

              <button
                type="button"
                onClick={() => setIsolateSelected((v) => !v)}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs border transition ${
                  isolateSelected
                    ? 'bg-purple-500/25 border-purple-300 text-purple-100'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                <Focus className="h-3.5 w-3.5" /> Isolate Organ
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-300">
                <span>Body Transparency</span>
                <span className="font-mono text-cyan-300">{Math.round(bodyOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.18}
                max={1}
                step={0.05}
                value={bodyOpacity}
                onChange={(e) => setBodyOpacity(parseFloat(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
              <span>Show 3D Hotspots</span>
              <input
                type="checkbox"
                checked={showHotspots}
                onChange={(e) => setShowHotspots(e.target.checked)}
                className="accent-cyan-400"
              />
            </label>
          </div>
        </HoloCard>

        {/* CENTER: 3D VIEWPORT */}
        <div className="lg:col-span-5 relative h-[540px] lg:h-[760px] rounded-2xl border border-cyan-500/30 bg-lab-950 overflow-hidden shadow-holo">
          <CanvasLoadingOverlay progress={loadProgress} label="Streaming Human Anatomy GLB..." />

          {loadError && (
            <div className="absolute top-14 left-4 right-4 z-20 rounded-xl bg-rose-950/90 border border-rose-400/50 p-3 text-xs text-rose-100">
              {loadError}
            </div>
          )}

          <AnatomyCanvas
            controlsRef={controlsRef}
            cameraPosition={[0.45, 0.28, 2.35]}
            controlsTarget={[0, 0.12, 0]}
          >
            <HumanBodyScene
              visibleLayers={visibleLayers}
              selectedStructure={selectedStructure}
              isolateSelected={isolateSelected}
              xrayMode={xrayMode}
              bodyOpacity={bodyOpacity}
              showHotspots={showHotspots}
              cameraGoal={cameraGoal}
              controlsRef={controlsRef}
              onSelectStructure={selectAndFocus}
              onHoverMesh={setHoveredLabel}
              onLoadProgress={setLoadProgress}
              onLoadError={setLoadError}
            />
          </AnatomyCanvas>

          {/* Hover Badge */}
          <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2">
            <div className="rounded-xl bg-lab-950/85 border border-cyan-400/35 px-3 py-1.5 text-xs backdrop-blur-md">
              <span className="text-slate-400 mr-1.5">Active:</span>
              <span className="font-semibold text-cyan-300">{hoveredLabel || selectedStructure.name}</span>
            </div>
          </div>

          {/* Tour Banner */}
          {tourIndex !== null && (
            <div className="absolute top-14 left-3 right-3 flex items-center justify-between rounded-xl bg-purple-950/85 border border-purple-400/40 px-3 py-2 text-xs text-purple-100 backdrop-blur-md">
              <span>
                Guided Tour {tourIndex + 1}/{GUIDED_TOUR_IDS.length}: <strong>{selectedStructure.name}</strong>
              </span>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => startOrStepTour(tourIndex - 1)} className="p-1 rounded hover:bg-purple-800">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => startOrStepTour(tourIndex + 1)} className="p-1 rounded hover:bg-purple-800">
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setTourIndex(null)} className="px-2 py-0.5 rounded bg-purple-800/70 text-[10px]">
                  Exit
                </button>
              </div>
            </div>
          )}

          {/* Bottom Camera Presets */}
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-center gap-1.5 rounded-xl bg-lab-950/85 border border-cyan-500/25 px-3 py-2 backdrop-blur-md">
            {(['front', 'back', 'left', 'right'] as CameraViewPreset[]).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setViewPreset(view)}
                className="rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1 text-[11px] capitalize text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200"
              >
                {view} View
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setIsolateSelected(false);
                setViewPreset('reset');
              }}
              className="rounded-lg bg-cyan-500/15 border border-cyan-400/40 px-2.5 py-1 text-[11px] text-cyan-200 flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>

        {/* RIGHT: STRUCTURE INFORMATION & COMPARISON PANEL */}
        <HoloCard className="lg:col-span-4 p-5 space-y-4 overflow-y-auto max-h-[760px]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                {SYSTEM_MAP[selectedStructure.systemId]?.name}
              </div>
              <h2 className="font-display text-xl font-bold text-white">{selectedStructure.name}</h2>
              {selectedStructure.latinName && (
                <div className="text-xs italic text-slate-400">
                  {selectedStructure.latinName} • /{selectedStructure.pronunciation}/
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => speakText(`${selectedStructure.name}. ${selectedStructure.functions[mode]}`)}
                className="rounded-xl bg-slate-900 border border-slate-700 p-2 text-cyan-300 hover:border-cyan-400"
                title="Pronounce & Read Aloud"
              >
                <Volume2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => toggleBookmark(selectedStructure.id)}
                className="rounded-xl bg-slate-900 border border-slate-700 p-2 text-amber-300 hover:border-amber-400"
                title="Bookmark Structure"
              >
                {isBookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <GlowButton
              variant="secondary"
              size="sm"
              onClick={() => {
                setTutorContext(selectedStructure.name);
                setTutorOpen(true);
              }}
            >
              <Sparkles className="h-3.5 w-3.5" /> Ask AI Tutor
            </GlowButton>
            <GlowButton variant="ghost" size="sm" onClick={downloadNotes}>
              <Download className="h-3.5 w-3.5" /> Study Notes
            </GlowButton>
            <GlowButton variant="ghost" size="sm" onClick={() => setShowCompare((c) => !c)}>
              <ArrowLeftRight className="h-3.5 w-3.5" /> Compare
            </GlowButton>
          </div>

          {showCompare && (
            <div className="rounded-xl bg-purple-950/40 border border-purple-400/35 p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-purple-200">Compare With:</span>
                <select
                  value={compareStructureId}
                  onChange={(e) => setCompareStructureId(e.target.value)}
                  className="rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-xs text-white"
                >
                  {ANATOMY_STRUCTURES.filter((s) => s.id !== selectedStructure.id).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg bg-slate-900/75 p-2">
                  <div className="font-semibold text-cyan-300">{selectedStructure.name}</div>
                  <p className="text-slate-300 mt-1">{selectedStructure.functions[mode]}</p>
                </div>
                <div className="rounded-lg bg-slate-900/75 p-2">
                  <div className="font-semibold text-purple-300">{compareTarget.name}</div>
                  <p className="text-slate-300 mt-1">{compareTarget.functions[mode]}</p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3 text-xs leading-relaxed">
            <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
              <div className="font-semibold text-cyan-300 mb-1">Body Location</div>
              <p className="text-slate-200">{selectedStructure.location}</p>
            </div>

            <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
              <div className="font-semibold text-cyan-300 mb-1">
                Main Functions ({mode === 'college' ? 'College Depth' : 'School Mode'})
              </div>
              <p className="text-slate-200">{selectedStructure.functions[mode]}</p>
            </div>

            <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
              <div className="font-semibold text-cyan-300 mb-1">Internal Structure</div>
              <p className="text-slate-200">{selectedStructure.internalStructure[mode]}</p>
            </div>

            <div className="rounded-xl bg-teal-950/30 border border-teal-500/25 p-3">
              <div className="font-semibold text-teal-300 mb-1">Normal Anatomical Variation</div>
              <p className="text-slate-300">{selectedStructure.normalVariation}</p>
            </div>

            <AnatomicalIllustration systemId={selectedStructure.systemId} />

            <div className="space-y-1.5">
              <div className="font-semibold text-white">Interesting Facts</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                {selectedStructure.interestingFacts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5">
              <div className="font-semibold text-white">Related Systems & Lessons</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => navigate(`/systems/${selectedStructure.systemId}`)}
                  className="rounded-lg bg-cyan-500/15 border border-cyan-400/35 px-2.5 py-1 text-[11px] text-cyan-200 hover:bg-cyan-500/25"
                >
                  Open {SYSTEM_MAP[selectedStructure.systemId]?.name} →
                </button>
                {selectedStructure.relatedSystems.map((rs) => (
                  <button
                    key={rs}
                    type="button"
                    onClick={() => navigate(`/systems/${rs}`)}
                    className="rounded-lg bg-slate-800 border border-slate-700 px-2.5 py-1 text-[11px] text-slate-300 hover:border-purple-400/50"
                  >
                    {SYSTEM_MAP[rs]?.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-800">
              Sources: {selectedStructure.referenceSources.join(' • ')} • Educational visualization only.
            </div>
          </div>
        </HoloCard>
      </div>
    </div>
  );
};
