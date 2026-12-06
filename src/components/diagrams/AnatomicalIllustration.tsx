import React from 'react';
import { SystemId } from '../../types/anatomy';

export const AnatomicalIllustration: React.FC<{ systemId: SystemId }> = ({ systemId }) => {
  switch (systemId) {
    case 'circulatory':
      return (
        <svg viewBox="0 0 360 180" className="w-full h-44 rounded-xl bg-lab-900/80 border border-cyan-500/20 p-2">
          <text x="14" y="20" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            DOUBLE CIRCULATION (DIAGRAM CONVENTION: RED=O2-RICH, BLUE=O2-POOR)
          </text>
          {/* Lungs */}
          <rect x="135" y="34" width="90" height="32" rx="10" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="180" y="54" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="600">Lungs (Alveoli)</text>
          {/* Heart */}
          <rect x="135" y="84" width="44" height="44" rx="6" fill="#1d4ed8" fillOpacity="0.45" stroke="#60a5fa" strokeWidth="1.5" />
          <text x="157" y="110" textAnchor="middle" fill="#bfdbfe" fontSize="10" fontWeight="700">R. Heart</text>
          <rect x="181" y="84" width="44" height="44" rx="6" fill="#b91c1c" fillOpacity="0.45" stroke="#f87171" strokeWidth="1.5" />
          <text x="203" y="110" textAnchor="middle" fill="#fecaca" fontSize="10" fontWeight="700">L. Heart</text>
          {/* Body Tissues */}
          <rect x="125" y="144" width="110" height="26" rx="8" fill="#1e293b" stroke="#a855f7" strokeWidth="1.5" />
          <text x="180" y="161" textAnchor="middle" fill="#e9d5ff" fontSize="10" fontWeight="600">Systemic Body Cells</text>
          {/* Arrows */}
          <path d="M150 84 V50 H135" fill="none" stroke="#60a5fa" strokeWidth="2" />
          <path d="M225 50 H210 V84" fill="none" stroke="#f87171" strokeWidth="2" />
          <path d="M225 106 H290 V157 H235" fill="none" stroke="#f87171" strokeWidth="2.2" />
          <path d="M125 157 H70 V106 H135" fill="none" stroke="#60a5fa" strokeWidth="2.2" />
          <text x="295" y="135" fill="#fca5a5" fontSize="9">Aorta</text>
          <text x="24" y="135" fill="#93c5fd" fontSize="9">Vena Cava</text>
        </svg>
      );
    case 'nervous':
    case 'brain-lab':
      return (
        <svg viewBox="0 0 360 180" className="w-full h-44 rounded-xl bg-lab-900/80 border border-cyan-500/20 p-2">
          <text x="14" y="20" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            NEURON SIGNALING & SYNAPTIC TRANSMISSION
          </text>
          <circle cx="72" cy="95" r="22" fill="#0891b2" fillOpacity="0.35" stroke="#00f0ff" strokeWidth="2" />
          <circle cx="72" cy="95" r="7" fill="#00f0ff" />
          <path d="M52 85 L28 65 M50 95 L22 95 M54 108 L30 128" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" />
          <text x="22" y="56" fill="#67e8f9" fontSize="9">Dendrites</text>
          <text x="58" y="132" fill="#a5f3fc" fontSize="9">Soma</text>
          <line x1="94" y1="95" x2="265" y2="95" stroke="#38bdf8" strokeWidth="3" />
          <rect x="115" y="85" width="34" height="20" rx="8" fill="#1e293b" stroke="#a855f7" strokeWidth="1.5" />
          <rect x="162" y="85" width="34" height="20" rx="8" fill="#1e293b" stroke="#a855f7" strokeWidth="1.5" />
          <rect x="209" y="85" width="34" height="20" rx="8" fill="#1e293b" stroke="#a855f7" strokeWidth="1.5" />
          <text x="145" y="76" fill="#d8b4fe" fontSize="9">Myelin Sheath + Nodes of Ranvier</text>
          <path d="M265 95 L292 78 M265 95 L292 112" stroke="#c084fc" strokeWidth="2.5" />
          <circle cx="296" cy="78" r="6" fill="#a855f7" />
          <circle cx="296" cy="112" r="6" fill="#a855f7" />
          <text x="275" y="142" fill="#e9d5ff" fontSize="9">Synapse</text>
        </svg>
      );
    case 'respiratory':
      return (
        <svg viewBox="0 0 360 180" className="w-full h-44 rounded-xl bg-lab-900/80 border border-cyan-500/20 p-2">
          <text x="14" y="20" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            ALVEOLAR GAS EXCHANGE (O2 IN / CO2 OUT)
          </text>
          <circle cx="135" cy="95" r="44" fill="#0284c7" fillOpacity="0.22" stroke="#38bdf8" strokeWidth="2" />
          <text x="135" y="92" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="600">Alveolus</text>
          <text x="135" y="108" textAnchor="middle" fill="#7dd3fc" fontSize="9">Air Space</text>
          <path d="M210 45 C245 75, 245 115, 210 145" fill="none" stroke="#ef4444" strokeWidth="14" strokeOpacity="0.45" />
          <text x="260" y="90" fill="#fca5a5" fontSize="10">Pulmonary</text>
          <text x="260" y="104" fill="#fca5a5" fontSize="10">Capillary</text>
          <path d="M168 84 H212" stroke="#22d3ee" strokeWidth="2" strokeDasharray="3 2" />
          <text x="180" y="78" fill="#67e8f9" fontSize="9">O2 →</text>
          <path d="M212 114 H168" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3 2" />
          <text x="176" y="128" fill="#fcd34d" fontSize="9">← CO2</text>
        </svg>
      );
    case 'urinary':
      return (
        <svg viewBox="0 0 360 180" className="w-full h-44 rounded-xl bg-lab-900/80 border border-cyan-500/20 p-2">
          <text x="14" y="20" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            NEPHRON FILTRATION, REABSORPTION & SECRETION
          </text>
          <circle cx="72" cy="82" r="24" fill="#f59e0b" fillOpacity="0.2" stroke="#fbbf24" strokeWidth="2" />
          <text x="72" y="85" textAnchor="middle" fill="#fde68a" fontSize="9">Glomerulus</text>
          <path d="M96 82 H150 V142 H205 V72 H285 V150" fill="none" stroke="#eab308" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <text x="115" y="68" fill="#fef08a" fontSize="9">PCT (Reabsorb)</text>
          <text x="150" y="160" fill="#fef08a" fontSize="9">Loop of Henle</text>
          <text x="225" y="62" fill="#fef08a" fontSize="9">DCT & Collecting Duct</text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 360 180" className="w-full h-44 rounded-xl bg-lab-900/80 border border-cyan-500/20 p-2">
          <text x="14" y="20" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            HUMANVERSE SYSTEM PHYSIOLOGY SCHEMATIC ({systemId.toUpperCase()})
          </text>
          <rect x="24" y="45" width="90" height="44" rx="8" fill="#0f172a" stroke="#00f0ff" strokeWidth="1.5" />
          <text x="69" y="71" textAnchor="middle" fill="#a5f3fc" fontSize="10">1. Input / Stimulus</text>
          <rect x="136" y="45" width="90" height="44" rx="8" fill="#0f172a" stroke="#3b82f6" strokeWidth="1.5" />
          <text x="181" y="71" textAnchor="middle" fill="#bfdbfe" fontSize="10">2. Organ Process</text>
          <rect x="248" y="45" width="90" height="44" rx="8" fill="#0f172a" stroke="#8b5cf6" strokeWidth="1.5" />
          <text x="293" y="71" textAnchor="middle" fill="#ddd6fe" fontSize="10">3. Homeostasis</text>
          <path d="M114 67 H136 M226 67 H248" stroke="#00f0ff" strokeWidth="2" />
          <path d="M293 89 V132 H69 V89" fill="none" stroke="#14b8a6" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="180" y="148" textAnchor="middle" fill="#5eead4" fontSize="10">Feedback & Systemic Integration</text>
        </svg>
      );
  }
};
