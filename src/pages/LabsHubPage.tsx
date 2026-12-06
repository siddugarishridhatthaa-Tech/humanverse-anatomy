import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { HoloCard } from '../components/ui/Primitives';
import { useLearning } from '../context/LearningContext';
import { LAB_MODULES } from '../data/labsData';

export const LabsHubPage: React.FC = () => {
  const { mode } = useLearning();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-300">
          <FlaskConical className="h-4 w-4" /> Advanced Futuristic Medical Laboratories
        </div>
        <h1 className="font-display text-3xl font-bold text-white">7 Specialized Science Labs</h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Dive deeper into organs, vessels, neurons, eukaryotic organelles, DNA replication, and microscopic histology in dedicated interactive 3D workbenches.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {LAB_MODULES.map((lab, idx) => (
          <HoloCard
            key={lab.id}
            onClick={() => navigate(`/labs/${lab.id}`)}
            className="p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-cyan-300">LAB 0{idx + 1}</span>
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: lab.accentColor, boxShadow: `0 0 12px ${lab.accentColor}` }}
                />
              </div>
              <h2 className="font-display text-xl font-bold text-white">{lab.name}</h2>
              <p className="text-xs text-cyan-200/80">{lab.subtitle}</p>
              <p className="text-xs text-slate-300 leading-relaxed">{lab.description[mode]}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {lab.interactiveFeatures.map((feat) => (
                  <span key={feat} className="rounded-lg bg-slate-900/90 border border-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                    {feat}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs font-semibold text-cyan-300">
              <span>Launch 3D Workbench</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </HoloCard>
        ))}
      </div>
    </div>
  );
};
