import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, History, Box, Layers, FlaskConical } from 'lucide-react';
import { ANATOMY_STRUCTURES } from '../../data/structuresData';
import { BODY_SYSTEMS } from '../../data/systemsData';
import { LAB_MODULES } from '../../data/labsData';
import { useLearning } from '../../context/LearningContext';

export const CommandSearchModal: React.FC = () => {
  const { isSearchOpen, setSearchOpen, profile, addSearchHistory } = useLearning();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        structures: ANATOMY_STRUCTURES.slice(0, 6),
        systems: BODY_SYSTEMS.slice(0, 4),
        labs: LAB_MODULES.slice(0, 3),
      };
    }
    return {
      structures: ANATOMY_STRUCTURES.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          (s.latinName && s.latinName.toLowerCase().includes(q)) ||
          s.location.toLowerCase().includes(q) ||
          s.keyTerms.some((t) => t.term.toLowerCase().includes(q))
      ).slice(0, 8),
      systems: BODY_SYSTEMS.filter(
        (sys) =>
          sys.name.toLowerCase().includes(q) ||
          sys.keyStructures.some((k) => k.toLowerCase().includes(q))
      ).slice(0, 5),
      labs: LAB_MODULES.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.focusStructures.some((f) => f.name.toLowerCase().includes(q))
      ).slice(0, 4),
    };
  }, [query]);

  if (!isSearchOpen) return null;

  const go = (path: string, label: string) => {
    addSearchHistory(label);
    setSearchOpen(false);
    navigate(path);
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm p-4 pt-16">
      <div className="w-full max-w-2xl glass-panel holo-border rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center gap-3 border-b border-cyan-500/20 px-4 py-3">
          <Search className="h-5 w-5 text-cyan-400 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search anatomy: Heart, Femur, Brainstem, Sciatic nerve, Aorta, Mitochondria..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {profile.searchHistory.length > 0 && !query && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                <History className="h-3.5 w-3.5" /> Recent Searches
              </div>
              <div className="flex flex-wrap gap-1.5">
                {profile.searchHistory.slice(0, 8).map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="rounded-lg bg-slate-800/80 border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:border-cyan-400/50"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.structures.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-cyan-300 mb-2">
                <Box className="h-3.5 w-3.5" /> 3D Anatomical Structures (Click to Highlight in 3D)
              </div>
              <div className="space-y-1.5">
                {results.structures.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() =>
                      go(
                        s.modelId === 'cell_eukaryotic' ? `/labs/cell` : `/explorer?structure=${s.id}`,
                        s.name
                      )
                    }
                    className="w-full flex items-center justify-between rounded-xl bg-slate-900/70 border border-slate-800 px-3 py-2 text-left hover:border-cyan-400/50 hover:bg-cyan-500/10 transition"
                  >
                    <div>
                      <div className="text-sm font-medium text-white">
                        {s.name}{' '}
                        {s.latinName && <span className="text-xs text-slate-400 italic">({s.latinName})</span>}
                      </div>
                      <div className="text-xs text-slate-400">
                        {s.systemId.toUpperCase()} • {s.location}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-cyan-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.systems.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-purple-300 mb-2">
                <Layers className="h-3.5 w-3.5" /> Body Systems
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {results.systems.map((sys) => (
                  <button
                    key={sys.id}
                    type="button"
                    onClick={() => go(`/systems/${sys.id}`, sys.name)}
                    className="flex items-center justify-between rounded-xl bg-slate-900/70 border border-slate-800 px-3 py-2 text-left hover:border-purple-400/50 transition"
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">{sys.name}</div>
                      <div className="text-[11px] text-slate-400">{sys.badgeText}</div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-purple-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.labs.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-teal-300 mb-2">
                <FlaskConical className="h-3.5 w-3.5" /> Specialized Medical Labs
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {results.labs.map((lab) => (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => go(`/labs/${lab.id}`, lab.name)}
                    className="flex items-center justify-between rounded-xl bg-slate-900/70 border border-slate-800 px-3 py-2 text-left hover:border-teal-400/50 transition"
                  >
                    <div className="text-xs font-semibold text-white">{lab.name}</div>
                    <ArrowRight className="h-3.5 w-3.5 text-teal-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
