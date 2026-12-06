import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Layers, Search } from 'lucide-react';
import { HoloCard } from '../components/ui/Primitives';
import { useLearning } from '../context/LearningContext';
import { BODY_SYSTEMS } from '../data/systemsData';

export const SystemsHubPage: React.FC = () => {
  const { mode } = useLearning();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('');

  const filtered = BODY_SYSTEMS.filter(
    (s) =>
      s.name.toLowerCase().includes(filter.toLowerCase()) ||
      s.keyStructures.some((k) => k.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-300">
            <Layers className="h-4 w-4" /> Complete Human Anatomy Curriculum
          </div>
          <h1 className="font-display text-3xl font-bold text-white">12 Human Body Systems</h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Every system module combines interactive 3D anatomy, physiological animations, labeled diagrams, interactive activities, and mastery quizzes tailored to{' '}
            <span className="text-cyan-300 font-semibold">{mode.toUpperCase()}</span> mode.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-lab-900 border border-cyan-500/30 px-3 py-2">
          <Search className="h-4 w-4 text-cyan-400" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter systems or organs..."
            className="w-56 bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((sys) => (
          <HoloCard
            key={sys.id}
            onClick={() => navigate(`/systems/${sys.id}`)}
            className="p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700"
                  style={{ color: sys.accentColor }}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: sys.accentColor }} />
                  {sys.badgeText}
                </span>
                <span className="text-[11px] text-slate-400">{sys.keyStructures.length} structures</span>
              </div>

              <h2 className="font-display text-xl font-bold text-white">{sys.name}</h2>
              <p className="text-xs text-cyan-200/80">{sys.subtitle}</p>
              <p className="text-xs text-slate-300 leading-relaxed">{sys.overview[mode]}</p>

              <div className="flex flex-wrap gap-1 pt-1">
                {sys.keyStructures.slice(0, 5).map((k) => (
                  <span key={k} className="rounded-md bg-slate-900/90 border border-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                    {k}
                  </span>
                ))}
                {sys.keyStructures.length > 5 && (
                  <span className="rounded-md px-1.5 py-0.5 text-[10px] text-cyan-300">
                    +{sys.keyStructures.length - 5} more
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs font-semibold text-cyan-300">
              <span>{sys.physiologySimulationName}</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </HoloCard>
        ))}
      </div>
    </div>
  );
};
