import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Brain,
  Clock,
  HeartPulse,
  RotateCcw,
  Sparkles,
  Target,
  Zap,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { AnatomyCanvas } from '../components/3d/AnatomyCanvas';
import { HumanBodyScene } from '../components/3d/HumanBodyScene';
import { LabScenes3D } from '../components/3d/LabScenes3D';
import { GlowButton, HoloCard } from '../components/ui/Primitives';
import { useLearning } from '../context/LearningContext';
import { ANATOMY_STRUCTURES, STRUCTURE_MAP } from '../data/structuresData';
import { DifficultyLevel, LayerId } from '../types/anatomy';

type GameId =
  | 'organ-hunter'
  | 'bone-detective'
  | 'blood-flow'
  | 'brain-master'
  | 'nerve-connection'
  | 'organ-matching'
  | 'memory-game'
  | 'speed-test';

const GAME_LIST: { id: GameId; title: string; desc: string }[] = [
  { id: 'organ-hunter', title: '1. Organ Hunter (3D)', desc: 'Click the target organ directly on the 3D human body.' },
  { id: 'bone-detective', title: '2. Bone Detective (3D)', desc: 'Locate target bones on the 3D human skeleton.' },
  { id: 'blood-flow', title: '3. Blood Flow Challenge', desc: 'Arrange the exact blood circulation pathway in order.' },
  { id: 'brain-master', title: '4. Brain Master (3D)', desc: 'Match brain regions & functions using the 3D brain.' },
  { id: 'nerve-connection', title: '5. Nerve Connection', desc: 'Connect the neural reflex arc from receptor to effector.' },
  { id: 'organ-matching', title: '6. Organ Matching', desc: 'Pair each organ with its primary physiological role.' },
  { id: 'memory-game', title: '7. Body Memory Game', desc: 'Flip cards to pair anatomical structures with clues.' },
  { id: 'speed-test', title: '8. Anatomy Speed Test', desc: 'Identify structures accurately before the countdown hits zero!' },
];

const BLOOD_ORDER = [
  'Right Atrium',
  'Right Ventricle',
  'Pulmonary Arteries → Lungs',
  'Pulmonary Veins → Left Atrium',
  'Left Ventricle',
  'Aorta → Body Tissues',
];

const NERVE_ORDER = [
  'Sensory Receptor detects stimulus',
  'Afferent Neuron carries signal to spinal cord',
  'Interneuron integrates reflex signal',
  'Motor Neuron exits ventral root',
  'Skeletal Muscle contracts as effector',
];

const MATCH_PAIRS = [
  { organ: 'Alveoli', role: 'O2 & CO2 gas diffusion in lungs' },
  { organ: 'Nephron', role: 'Filters blood plasma to form urine' },
  { organ: 'Mitochondria', role: 'Generates cellular ATP energy' },
  { organ: 'Hippocampus', role: 'Consolidates long-term memories' },
  { organ: 'Gallbladder', role: 'Stores and concentrates liver bile' },
];

export const GamesPage: React.FC = () => {
  const { awardGameXp, markMissionEvent } = useLearning();
  const [activeGame, setActiveGame] = useState<GameId>('organ-hunter');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('beginner');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [score, setScore] = useState(0);

  // Organ Hunter & Bone Detective state
  const organTargets = useMemo(() => ['heart', 'lungs-trachea-diaphragm', 'stomach', 'kidneys-bladder', 'brain-cerebrum'], []);
  const boneTargets = useMemo(() => ['skull-cranium', 'vertebral-column', 'rib-cage-sternum', 'pelvis', 'femur'], []);
  const [roundIdx, setRoundIdx] = useState(0);

  // Blood Flow & Nerve Sequence state
  const [seqPool, setSeqPool] = useState<string[]>([]);
  const [seqPicked, setSeqPicked] = useState<string[]>([]);

  // Brain Master state
  const brainQuestions = useMemo(
    () => [
      { prompt: 'Which region processes visual shapes and colors?', answer: 'brain_occipital_lobe', label: 'Occipital Lobe' },
      { prompt: 'Which lobe manages planning, speech production, and voluntary movement?', answer: 'brain_frontal_lobe', label: 'Frontal Lobe' },
      { prompt: 'Which structure coordinates balance and smooth muscle timing?', answer: 'brain_cerebellum', label: 'Cerebellum' },
      { prompt: 'Which brainstem region regulates involuntary breathing and heart rate?', answer: 'brain_brainstem', label: 'Brainstem' },
    ],
    []
  );

  // Organ Matching state
  const [selectedOrgan, setSelectedOrgan] = useState<string | null>(null);
  const [matchedOrgans, setMatchedOrgans] = useState<string[]>([]);

  // Memory Game state
  const memoryDeckBase = useMemo(
    () => [
      { key: 'heart', text: 'Heart' },
      { key: 'heart', text: '4-Chamber Pump' },
      { key: 'femur', text: 'Femur' },
      { key: 'femur', text: 'Longest Thigh Bone' },
      { key: 'neuron', text: 'Neuron' },
      { key: 'neuron', text: 'Action Potential Cell' },
      { key: 'nephron', text: 'Nephron' },
      { key: 'nephron', text: 'Kidney Filter Unit' },
    ],
    []
  );
  const [cards, setCards] = useState<{ id: number; key: string; text: string; flipped: boolean; solved: boolean }[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);

  // Speed Test state
  const [speedTime, setSpeedTime] = useState(30);
  const [speedRunning, setSpeedRunning] = useState(false);
  const [speedQIdx, setSpeedQIdx] = useState(0);

  const xpMultiplier = difficulty === 'beginner' ? 1 : difficulty === 'intermediate' ? 1.5 : 2;

  const resetGameState = (game: GameId) => {
    setActiveGame(game);
    setFeedback(null);
    setScore(0);
    setRoundIdx(0);
    setSeqPicked([]);
    setSelectedOrgan(null);
    setMatchedOrgans([]);
    setSpeedRunning(false);
    setSpeedTime(difficulty === 'advanced' ? 20 : 30);
    setSpeedQIdx(0);

    if (game === 'blood-flow') {
      setSeqPool([...BLOOD_ORDER].sort(() => Math.random() - 0.5));
    } else if (game === 'nerve-connection') {
      setSeqPool([...NERVE_ORDER].sort(() => Math.random() - 0.5));
    } else if (game === 'memory-game') {
      const shuffled = [...memoryDeckBase]
        .sort(() => Math.random() - 0.5)
        .map((c, id) => ({ id, ...c, flipped: false, solved: false }));
      setCards(shuffled);
      setFlippedIndices([]);
    }
  };

  useEffect(() => {
    resetGameState(activeGame);
  }, [difficulty]);

  useEffect(() => {
    if (!speedRunning || activeGame !== 'speed-test') return;
    if (speedTime <= 0) {
      setSpeedRunning(false);
      setFeedback({
        ok: score > 0,
        msg: `Time’s up! Final score: ${score}. ${score >= 3 ? 'Great speed!' : 'Tip: Review structure locations in the 3D Explorer.'}`,
      });
      if (score > 0) awardGameXp('Anatomy Speed Test', Math.round(score * 20 * xpMultiplier));
      return;
    }
    const timer = setTimeout(() => setSpeedTime((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [speedRunning, speedTime, activeGame]);

  const handle3DHuntClick = (clickedId: string, targets: string[], gameName: string) => {
    const targetId = targets[roundIdx % targets.length];
    if (clickedId === targetId) {
      const pts = Math.round(35 * xpMultiplier);
      setScore((s) => s + pts);
      setFeedback({ ok: true, msg: `Spot on! Found ${STRUCTURE_MAP[targetId]?.name}. +${pts} XP!` });
      awardGameXp(gameName, pts);
      setRoundIdx((i) => i + 1);
    } else {
      setFeedback({
        ok: false,
        msg: `You clicked ${STRUCTURE_MAP[clickedId]?.name || clickedId}. Keep scanning for ${STRUCTURE_MAP[targetId]?.name}! (0 XP)`,
      });
    }
  };

  const handleSequencePick = (item: string, correctSeq: string[], gameName: string, missionMetric?: 'blood_trace' | 'nerves_identified') => {
    const expected = correctSeq[seqPicked.length];
    if (item === expected) {
      const next = [...seqPicked, item];
      setSeqPicked(next);
      setSeqPool((pool) => pool.filter((p) => p !== item));
      if (next.length === correctSeq.length) {
        const xp = Math.round(90 * xpMultiplier);
        setScore(xp);
        setFeedback({ ok: true, msg: `Perfect physiological pathway! +${xp} XP earned.` });
        awardGameXp(gameName, xp);
        if (missionMetric) markMissionEvent(missionMetric, 2);
      } else {
        setFeedback({ ok: true, msg: `Correct step ${next.length}/${correctSeq.length}! Keep going.` });
      }
    } else {
      setFeedback({
        ok: false,
        msg: `Not quite: "${item}" comes later in the pathway. Next needed: Step ${seqPicked.length + 1}.`,
      });
    }
  };

  const handleCardFlip = (idx: number) => {
    if (flippedIndices.length >= 2 || cards[idx].flipped || cards[idx].solved) return;
    const nextCards = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    setCards(nextCards);
    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      const [a, b] = nextFlipped;
      if (nextCards[a].key === nextCards[b].key) {
        setTimeout(() => {
          setCards((prev) => {
            const solved = prev.map((c, i) => (i === a || i === b ? { ...c, solved: true } : c));
            if (solved.every((c) => c.solved)) {
              const xp = Math.round(100 * xpMultiplier);
              awardGameXp('Memory Game', xp);
              setFeedback({ ok: true, msg: `All pairs matched! +${xp} XP!` });
            }
            return solved;
          });
          setFlippedIndices([]);
        }, 350);
      } else {
        setTimeout(() => {
          setCards((prev) => prev.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c)));
          setFlippedIndices([]);
        }, 750);
      }
    }
  };

  const skeletonOnlyLayers: Record<LayerId, boolean> = {
    skin: false, skeleton: true, muscles: false, nervous: false, circulatory: false,
    respiratory: false, digestive: false, urinary: false, endocrine: false, reproductive: false, lymphatic: false,
  };

  const organLayers: Record<LayerId, boolean> = {
    skin: false, skeleton: false, muscles: false, nervous: true, circulatory: true,
    respiratory: true, digestive: true, urinary: true, endocrine: false, reproductive: false, lymphatic: false,
  };

  const speedQ = ANATOMY_STRUCTURES[speedQIdx % ANATOMY_STRUCTURES.length];
  const speedOptions = useMemo(() => {
    const others = ANATOMY_STRUCTURES.filter((s) => s.id !== speedQ.id).slice(0, 3);
    return [speedQ, ...others].sort((a, b) => a.name.localeCompare(b.name));
  }, [speedQ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
            Gamified Anatomy Arena • 8 Playable Modes
          </div>
          <h1 className="font-display text-3xl font-bold text-white">Interactive Anatomy Games</h1>
          <p className="text-sm text-slate-300">
            Earn XP only on accurate answers and completed challenges. Switch difficulty anytime.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-lab-900 border border-cyan-500/25 p-1 text-xs">
          {(['beginner', 'intermediate', 'advanced'] as DifficultyLevel[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setDifficulty(lvl)}
              className={`rounded-lg px-3 py-1.5 capitalize font-medium transition ${
                difficulty === lvl
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {lvl} ({lvl === 'beginner' ? '1x' : lvl === 'intermediate' ? '1.5x' : '2x'} XP)
            </button>
          ))}
        </div>
      </div>

      {/* Game Selector Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        {GAME_LIST.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => resetGameState(g.id)}
            className={`rounded-xl border p-3 text-left transition ${
              activeGame === g.id
                ? 'bg-cyan-500/15 border-cyan-400/60 text-white shadow-holo'
                : 'bg-lab-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
            }`}
          >
            <div className="text-xs font-semibold text-cyan-300">{g.title}</div>
            <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{g.desc}</div>
          </button>
        ))}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
            feedback.ok
              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
              : 'bg-rose-500/15 border-rose-400/40 text-rose-100'
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Active Game Arena */}
      <HoloCard className="p-6">
        {(activeGame === 'organ-hunter' || activeGame === 'bone-detective') && (
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/15 border border-cyan-400/35 px-3 py-1 text-xs text-cyan-200">
                <Target className="h-3.5 w-3.5" />
                {activeGame === 'organ-hunter' ? 'Organ Hunter 3D' : 'Bone Detective 3D'}
              </div>
              <h2 className="font-display text-2xl font-bold text-white">
                Locate:{' '}
                <span className="text-cyan-300">
                  {STRUCTURE_MAP[(activeGame === 'organ-hunter' ? organTargets : boneTargets)[roundIdx % 5]]?.name}
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                Rotate the 3D model and click directly on the matching anatomical structure (or its hotspot).
              </p>
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 text-xs">
                <div>Hint: {STRUCTURE_MAP[(activeGame === 'organ-hunter' ? organTargets : boneTargets)[roundIdx % 5]]?.location}</div>
                <div className="mt-2 font-mono text-cyan-300">Session Score: {score} XP</div>
              </div>
            </div>
            <div className="lg:col-span-7 h-[420px] rounded-2xl border border-cyan-500/25 overflow-hidden bg-lab-950">
              <AnatomyCanvas cameraPosition={[0, 0.2, 2.2]} controlsTarget={[0, 0.1, 0]}>
                <HumanBodyScene
                  visibleLayers={activeGame === 'organ-hunter' ? organLayers : skeletonOnlyLayers}
                  selectedStructure={null}
                  showHotspots={difficulty === 'beginner'}
                  onSelectStructure={(s) =>
                    handle3DHuntClick(
                      s.id,
                      activeGame === 'organ-hunter' ? organTargets : boneTargets,
                      activeGame === 'organ-hunter' ? 'Organ Hunter' : 'Bone Detective'
                    )
                  }
                />
              </AnatomyCanvas>
            </div>
          </div>
        )}

        {(activeGame === 'blood-flow' || activeGame === 'nerve-connection') && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                {activeGame === 'blood-flow' ? (
                  <><HeartPulse className="h-5 w-5 text-rose-400" /> Blood Flow Challenge</>
                ) : (
                  <><Zap className="h-5 w-5 text-cyan-400" /> Nerve Connection Reflex Arc</>
                )}
              </h2>
              <GlowButton variant="ghost" size="sm" onClick={() => resetGameState(activeGame)}>
                <RotateCcw className="h-3.5 w-3.5" /> Shuffle
              </GlowButton>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="text-xs font-mono text-slate-400 uppercase">Available Steps (Click in Correct Order)</div>
                {seqPool.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      handleSequencePick(
                        item,
                        activeGame === 'blood-flow' ? BLOOD_ORDER : NERVE_ORDER,
                        activeGame === 'blood-flow' ? 'Blood Flow Challenge' : 'Nerve Connection',
                        activeGame === 'blood-flow' ? 'blood_trace' : 'nerves_identified'
                      )
                    }
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-left text-xs text-white hover:border-cyan-400"
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                <div className="text-xs font-mono text-cyan-300 uppercase">Your Pathway Sequence</div>
                {seqPicked.map((item, i) => (
                  <div key={item} className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3 py-2 text-xs text-emerald-100">
                    {i + 1}. {item}
                  </div>
                ))}
                {seqPicked.length === 0 && (
                  <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-500">
                    Click the starting step on the left to begin tracing!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeGame === 'brain-master' && (
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-purple-300">
                <Brain className="h-4 w-4" /> Brain Master 3D
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                {brainQuestions[roundIdx % brainQuestions.length].prompt}
              </h2>
              <p className="text-xs text-slate-400">
                Click the correct lobe/region on the 3D Brain OR select below:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {brainQuestions.map((bq) => (
                  <button
                    key={bq.answer}
                    type="button"
                    onClick={() => {
                      const target = brainQuestions[roundIdx % brainQuestions.length];
                      if (bq.answer === target.answer) {
                        const pts = Math.round(40 * xpMultiplier);
                        setScore((s) => s + pts);
                        setFeedback({ ok: true, msg: `Correct! ${bq.label}. +${pts} XP` });
                        awardGameXp('Brain Master', pts);
                        setRoundIdx((i) => i + 1);
                      } else {
                        setFeedback({ ok: false, msg: `Not ${bq.label} — try again! (0 XP)` });
                      }
                    }}
                    className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white hover:border-purple-400"
                  >
                    {bq.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-7 h-[380px] rounded-2xl border border-purple-500/25 overflow-hidden bg-lab-950">
              <AnatomyCanvas cameraPosition={[0.3, 0.3, 2.8]} controlsTarget={[0, 0, 0]} showGridRing={false}>
                <LabScenes3D
                  labId="brain"
                  onSelectMesh={(meshName) => {
                    const target = brainQuestions[roundIdx % brainQuestions.length];
                    if (meshName === target.answer) {
                      const pts = Math.round(45 * xpMultiplier);
                      setScore((s) => s + pts);
                      setFeedback({ ok: true, msg: `3D Direct Hit: ${target.label}! +${pts} XP` });
                      awardGameXp('Brain Master', pts);
                      setRoundIdx((i) => i + 1);
                    } else {
                      setFeedback({ ok: false, msg: `Clicked ${meshName.replace(/_/g, ' ')}. Look for ${target.label}!` });
                    }
                  }}
                />
              </AnatomyCanvas>
            </div>
          </div>
        )}

        {activeGame === 'organ-matching' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-white">Organ Matching</h2>
            <p className="text-xs text-slate-300">Click an organ on the left, then click its matching function on the right.</p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                {MATCH_PAIRS.map((p) => {
                  const done = matchedOrgans.includes(p.organ);
                  return (
                    <button
                      key={p.organ}
                      type="button"
                      disabled={done}
                      onClick={() => setSelectedOrgan(p.organ)}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left text-xs ${
                        done
                          ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                          : selectedOrgan === p.organ
                          ? 'bg-cyan-500/25 border-cyan-400 text-white'
                          : 'bg-slate-900 border-slate-700 text-slate-200'
                      }`}
                    >
                      {p.organ}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2">
                {[...MATCH_PAIRS]
                  .sort((a, b) => a.role.localeCompare(b.role))
                  .map((p) => {
                    const done = matchedOrgans.includes(p.organ);
                    return (
                      <button
                        key={p.role}
                        type="button"
                        disabled={done || !selectedOrgan}
                        onClick={() => {
                          if (selectedOrgan === p.organ) {
                            const next = [...matchedOrgans, p.organ];
                            setMatchedOrgans(next);
                            setSelectedOrgan(null);
                            setFeedback({ ok: true, msg: `Matched ${p.organ}!` });
                            if (next.length === MATCH_PAIRS.length) {
                              const xp = Math.round(90 * xpMultiplier);
                              awardGameXp('Organ Matching', xp);
                              setFeedback({ ok: true, msg: `All 5 pairs matched! +${xp} XP` });
                            }
                          } else {
                            setFeedback({ ok: false, msg: `${selectedOrgan} does not perform "${p.role}".` });
                            setSelectedOrgan(null);
                          }
                        }}
                        className={`w-full rounded-xl border px-3 py-2.5 text-left text-xs ${
                          done
                            ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                            : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400'
                        }`}
                      >
                        {p.role}
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {activeGame === 'memory-game' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">Human Body Memory Game</h2>
              <GlowButton variant="ghost" size="sm" onClick={() => resetGameState('memory-game')}>
                <RotateCcw className="h-3.5 w-3.5" /> New Deal
              </GlowButton>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {cards.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleCardFlip(idx)}
                  className={`h-24 rounded-xl border p-3 text-xs font-semibold transition ${
                    c.solved
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : c.flipped
                      ? 'bg-cyan-500/25 border-cyan-300 text-white'
                      : 'bg-slate-900/90 border-slate-700 text-cyan-300 hover:border-cyan-400/50'
                  }`}
                >
                  {c.flipped || c.solved ? c.text : 'HUMANVERSE SCAN'}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeGame === 'speed-test' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-400" /> Anatomy Speed Test
              </h2>
              <div className="flex items-center gap-4 text-sm font-mono">
                <span className="text-amber-300">{speedTime}s</span>
                <span className="text-cyan-300">Score: {score}</span>
              </div>
            </div>

            {!speedRunning ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs text-slate-300">
                  Identify as many anatomical structures from their location clues before the timer ends!
                </p>
                <GlowButton
                  onClick={() => {
                    setScore(0);
                    setFeedback(null);
                    setSpeedTime(difficulty === 'advanced' ? 20 : 30);
                    setSpeedRunning(true);
                  }}
                >
                  <Sparkles className="h-4 w-4" /> Start Speed Test
                </GlowButton>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl bg-slate-900 border border-cyan-500/30 p-4 text-sm text-white">
                  Clue: <strong>{speedQ.location}</strong> — {speedQ.functions.school}
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {speedOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (opt.id === speedQ.id) {
                          setScore((s) => s + 1);
                          setFeedback({ ok: true, msg: `Fast & accurate! ${opt.name}` });
                        } else {
                          setFeedback({ ok: false, msg: `Missed! That was ${speedQ.name}.` });
                        }
                        setSpeedQIdx((i) => i + 1);
                      }}
                      className="rounded-xl bg-slate-900 border border-slate-700 px-4 py-3 text-left text-xs text-white hover:border-cyan-400"
                    >
                      {opt.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </HoloCard>
    </div>
  );
};
