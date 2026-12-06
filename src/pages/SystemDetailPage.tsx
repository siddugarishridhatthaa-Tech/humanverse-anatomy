import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  Pause,
  ScanLine,
  Sparkles,
  CheckCircle2,
  XCircle,
  Volume2,
  Box,
} from 'lucide-react';
import { AnatomyCanvas, CanvasLoadingOverlay } from '../components/3d/AnatomyCanvas';
import { SystemPhysiology3D } from '../components/3d/SystemPhysiology3D';
import { AnatomicalIllustration } from '../components/diagrams/AnatomicalIllustration';
import { GlowButton, HoloCard } from '../components/ui/Primitives';
import { useLearning } from '../context/LearningContext';
import { QUIZ_QUESTIONS } from '../data/gamesAndQuizzesData';
import { ANATOMY_STRUCTURES } from '../data/structuresData';
import { BODY_SYSTEMS, SYSTEM_MAP } from '../data/systemsData';
import { speakText } from '../services/speechService';
import { SystemId } from '../types/anatomy';

export const SystemDetailPage: React.FC = () => {
  const { systemId } = useParams<{ systemId: string }>();
  const navigate = useNavigate();
  const { mode, setTutorOpen, setTutorContext, recordCorrectQuizAnswer, markMissionEvent } =
    useLearning();

  const system = SYSTEM_MAP[(systemId as SystemId) || 'skeletal'] || BODY_SYSTEMS[0];

  const [animatePhysiology, setAnimatePhysiology] = useState(true);
  const [xrayMode, setXrayMode] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setTutorContext(system.name);
    setActiveStep(0);
  }, [system.id, system.name, setTutorContext]);

  const relatedStructures = useMemo(
    () => ANATOMY_STRUCTURES.filter((s) => s.systemId === system.id),
    [system.id]
  );

  const systemQuizzes = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => q.systemId === system.id),
    [system.id]
  );

  const handleSubmitQuestion = (qId: string, correctIdx: number, difficulty: string, xp: number) => {
    if (selectedAnswers[qId] === undefined) return;
    setSubmittedQuiz((prev) => ({ ...prev, [qId]: true }));
    if (selectedAnswers[qId] === correctIdx) {
      recordCorrectQuizAnswer(qId, system.id, difficulty, xp);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link to="/systems" className="inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> All 12 Body Systems
          </Link>
          <h1 className="font-display text-3xl font-bold text-white">{system.name}</h1>
          <p className="text-sm text-slate-300">{system.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <GlowButton
            variant="secondary"
            size="sm"
            onClick={() => speakText(`${system.name}. ${system.overview[mode]}`)}
          >
            <Volume2 className="h-3.5 w-3.5" /> Read Aloud
          </GlowButton>
          <GlowButton
            size="sm"
            onClick={() => {
              setTutorContext(system.name);
              setTutorOpen(true);
            }}
          >
            <Sparkles className="h-3.5 w-3.5" /> Ask AI Tutor
          </GlowButton>
        </div>
      </div>

      {/* 3D Interactive Module + Physiology Controls */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 relative h-[460px] rounded-2xl border border-cyan-500/30 bg-lab-950 overflow-hidden shadow-holo">
          <CanvasLoadingOverlay progress={loadProgress} label={`Loading ${system.name} 3D GLB...`} />
          <AnatomyCanvas cameraPosition={[0, 0.25, 2.3]} controlsTarget={[0, 0.05, 0]}>
            <SystemPhysiology3D
              systemId={system.id}
              modelId={system.modelId}
              animatePhysiology={animatePhysiology}
              xrayMode={xrayMode}
              onLoadProgress={setLoadProgress}
            />
          </AnatomyCanvas>

          <div className="absolute top-3 left-3 rounded-xl bg-lab-950/85 border border-cyan-400/35 px-3 py-1.5 text-xs text-cyan-200 backdrop-blur-md">
            {system.physiologySimulationName}
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-lab-950/85 border border-cyan-500/25 px-3 py-2 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAnimatePhysiology((a) => !a)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 px-3 py-1 text-xs text-cyan-200"
              >
                {animatePhysiology ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {animatePhysiology ? 'Pause Animation' : 'Play Physiology'}
              </button>
              <button
                type="button"
                onClick={() => setXrayMode((x) => !x)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs border ${
                  xrayMode
                    ? 'bg-purple-500/25 border-purple-400 text-purple-100'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                <ScanLine className="h-3.5 w-3.5" /> X-Ray
              </button>
            </div>
            <Link
              to={`/explorer${relatedStructures[0] ? `?structure=${relatedStructures[0].id}` : ''}`}
              className="text-xs text-cyan-300 hover:underline flex items-center gap-1"
            >
              <Box className="h-3.5 w-3.5" /> Open in Full Body Explorer
            </Link>
          </div>
        </div>

        {/* Overview & Physiology Description */}
        <HoloCard className="lg:col-span-5 p-5 space-y-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-300 mb-1">
              System Overview ({mode} mode)
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{system.overview[mode]}</p>
          </div>

          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-purple-300 mb-1">
              How It Works
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{system.howItWorks[mode]}</p>
          </div>

          <div className="rounded-xl bg-teal-950/35 border border-teal-500/30 p-3 text-xs text-teal-100">
            <strong>Scientific Accuracy & Variation Note:</strong> {system.clinicalNote}
          </div>

          <AnatomicalIllustration systemId={system.id} />
        </HoloCard>
      </div>

      {/* Key Structures + Interactive Step Activity */}
      <div className="grid lg:grid-cols-12 gap-6">
        <HoloCard className="lg:col-span-6 p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-white">Anatomical Structures</h2>
          <div className="flex flex-wrap gap-2">
            {system.keyStructures.map((name) => (
              <span
                key={name}
                className="rounded-xl bg-slate-900/90 border border-slate-700/80 px-3 py-1.5 text-xs text-slate-200"
              >
                {name}
              </span>
            ))}
          </div>

          {relatedStructures.length > 0 && (
            <div className="pt-2 space-y-2">
              <div className="text-xs font-mono uppercase text-cyan-300">
                Inspect 3D Organs in Master Explorer
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {relatedStructures.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => navigate(`/explorer?structure=${s.id}`)}
                    className="rounded-xl bg-cyan-500/10 border border-cyan-400/30 p-2.5 text-left hover:bg-cyan-500/20 transition"
                  >
                    <div className="text-xs font-semibold text-white">{s.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">{s.location}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </HoloCard>

        <HoloCard className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">
              Interactive Activity: {system.interactiveActivityTitle}
            </h2>
            <span className="text-xs font-mono text-cyan-300">
              Step {activeStep + 1}/{system.interactiveSteps.length}
            </span>
          </div>

          <div className="space-y-2">
            {system.interactiveSteps.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                onClick={() => {
                  setActiveStep(idx);
                  if (system.id === 'circulatory' && idx === system.interactiveSteps.length - 1) {
                    markMissionEvent('blood_trace', 1);
                  }
                }}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  activeStep === idx
                    ? 'bg-cyan-500/15 border-cyan-400/50 text-white'
                    : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="text-xs font-semibold text-cyan-300">{st.step}</div>
                <div className="text-xs text-slate-200 mt-0.5">{st.detail}</div>
              </button>
            ))}
          </div>
        </HoloCard>
      </div>

      {/* System Mastery Quiz */}
      <HoloCard className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-white">{system.name} Quiz</h2>
            <p className="text-xs text-slate-400">
              Earn XP for accurate answers. Incorrect answers receive no XP reward.
            </p>
          </div>
          <span className="text-[11px] text-slate-400">Sources: {system.references.join(' • ')}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {systemQuizzes.map((q) => {
            const chosen = selectedAnswers[q.id];
            const done = submittedQuiz[q.id];
            const correct = chosen === q.correctIndex;
            return (
              <div key={q.id} className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="uppercase text-purple-300">{q.difficulty}</span>
                  <span className="text-cyan-300">+{q.xpReward} XP</span>
                </div>
                <div className="text-sm font-medium text-white">{q.question}</div>
                <div className="space-y-1.5">
                  {q.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={done}
                      onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                      className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition ${
                        done
                          ? idx === q.correctIndex
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                            : chosen === idx
                            ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                            : 'bg-slate-950/60 border-slate-800 text-slate-500'
                          : chosen === idx
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {done ? (
                  <div className="text-xs rounded-lg bg-slate-950/90 p-2.5 space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold">
                      {correct ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-400" />
                      )}
                      <span className={correct ? 'text-emerald-300' : 'text-rose-300'}>
                        {correct ? `Correct! +${q.xpReward} XP` : 'Incorrect (0 XP awarded)'}
                      </span>
                    </div>
                    <p className="text-slate-300">{q.explanation}</p>
                  </div>
                ) : (
                  <GlowButton
                    size="sm"
                    disabled={chosen === undefined}
                    onClick={() => handleSubmitQuestion(q.id, q.correctIndex, q.difficulty, q.xpReward)}
                  >
                    Check Answer
                  </GlowButton>
                )}
              </div>
            );
          })}
        </div>
      </HoloCard>
    </div>
  );
};
