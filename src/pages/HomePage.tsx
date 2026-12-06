import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  Compass,
  Flame,
  Layers,
  Search,
  Sparkles,
  Zap,
  FlaskConical,
  Gamepad2,
} from 'lucide-react';
import { AnatomyCanvas, CanvasLoadingOverlay } from '../components/3d/AnatomyCanvas';
import { HumanBodyScene } from '../components/3d/HumanBodyScene';
import { GlowButton, HoloCard } from '../components/ui/Primitives';
import { useLearning } from '../context/LearningContext';
import { BODY_SYSTEMS } from '../data/systemsData';
import { ANATOMY_STRUCTURES, STRUCTURE_MAP } from '../data/structuresData';
import { ACHIEVEMENT_BADGES, DAILY_CHALLENGE_POOL, MISSIONS } from '../data/gamesAndQuizzesData';
import { LESSONS } from '../data/lessonsData';
import { LayerId } from '../types/anatomy';

const HERO_DEFAULT_LAYERS: Record<LayerId, boolean> = {
  skin: true,
  skeleton: true,
  muscles: false,
  nervous: true,
  circulatory: true,
  respiratory: true,
  digestive: true,
  urinary: true,
  endocrine: true,
  reproductive: false,
  lymphatic: true,
};

export const HomePage: React.FC = () => {
  const {
    profile,
    mode,
    currentLevel,
    setSearchOpen,
    markStructureExplored,
    awardGameXp,
    setTutorContext,
  } = useLearning();
  const navigate = useNavigate();

  const [heroLayers, setHeroLayers] = useState<Record<LayerId, boolean>>(HERO_DEFAULT_LAYERS);
  const [loadProgress, setLoadProgress] = useState(0);
  const [dailyChoice, setDailyChoice] = useState<number | null>(null);
  const [dailySubmitted, setDailySubmitted] = useState(false);

  const dailyChallenge = useMemo(() => {
    const dayIndex = new Date().getDate() % DAILY_CHALLENGE_POOL.length;
    return DAILY_CHALLENGE_POOL[dayIndex];
  }, []);

  const recentlyExplored = useMemo(
    () =>
      profile.exploredStructureIds
        .map((id) => STRUCTURE_MAP[id])
        .filter(Boolean)
        .slice(0, 4),
    [profile.exploredStructureIds]
  );

  const recommendedLessons = useMemo(() => {
    const uncompleted = LESSONS.filter((l) => !profile.completedLessonIds.includes(l.id));
    return (uncompleted.length > 0 ? uncompleted : LESSONS).slice(0, 3);
  }, [profile.completedLessonIds]);

  const handleDailySubmit = () => {
    if (dailyChoice === null || dailySubmitted) return;
    setDailySubmitted(true);
    if (dailyChoice === dailyChallenge.correctIndex) {
      awardGameXp('Daily Challenge', dailyChallenge.xpReward);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-12">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl glass-panel holo-border p-6 lg:p-10">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5 z-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/10 border border-cyan-400/35 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-300">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              ENTER THE HUMAN BODY. DISCOVER THE SCIENCE OF LIFE.
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08]"
            >
              DISCOVER THE{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                UNIVERSE
              </span>{' '}
              INSIDE YOU.
            </motion.h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Explore the human body through immersive 3D anatomy, interactive experiments, and
              gamified learning. Designed for School Students, College Learners, and Future Scientists.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <GlowButton size="lg" onClick={() => navigate('/explorer')}>
                <Box className="h-4 w-4" />
                ENTER HUMANVERSE
              </GlowButton>
              <GlowButton variant="secondary" size="lg" onClick={() => navigate('/systems')}>
                <Layers className="h-4 w-4" />
                EXPLORE 3D BODY
              </GlowButton>
              <GlowButton variant="ghost" size="lg" onClick={() => navigate('/learn')}>
                <BookOpen className="h-4 w-4" />
                START LEARNING
              </GlowButton>
            </div>

            {/* Quick Universal Search Bar */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="w-full max-w-md flex items-center justify-between rounded-2xl bg-lab-900/90 border border-cyan-500/25 px-4 py-2.5 text-left text-xs text-slate-400 hover:border-cyan-400/50 transition"
            >
              <span className="flex items-center gap-2">
                <Search className="h-4 w-4 text-cyan-400" />
                Search anatomy: Heart, Femur, Brainstem, Sciatic nerve, Mitochondria...
              </span>
              <span className="font-mono text-[10px] text-cyan-300">Ctrl+K</span>
            </button>
          </div>

          {/* 2. INTERACTIVE 3D HUMAN BODY PREVIEW */}
          <div className="lg:col-span-6 relative h-[420px] sm:h-[480px] rounded-2xl border border-cyan-500/25 bg-lab-950/90 overflow-hidden">
            <CanvasLoadingOverlay progress={loadProgress} label="Booting 3D Anatomical Scanner..." />
            <AnatomyCanvas cameraPosition={[0.25, 0.25, 2.25]} controlsTarget={[0, 0.12, 0]}>
              <HumanBodyScene
                visibleLayers={heroLayers}
                selectedStructure={null}
                autoRotate
                showHotspots={false}
                onLoadProgress={setLoadProgress}
                onSelectStructure={(s) => {
                  markStructureExplored(s.id);
                  setTutorContext(s.name);
                  navigate(`/explorer?structure=${s.id}`);
                }}
              />
            </AnatomyCanvas>

            {/* Floating Scientific Info Panels */}
            <div className="pointer-events-none absolute top-3 left-3 rounded-xl bg-lab-950/80 border border-cyan-400/30 px-3 py-2 backdrop-blur-md">
              <div className="text-[10px] font-mono text-cyan-300 uppercase">Holographic Bio-Scan</div>
              <div className="text-xs font-semibold text-white">11 Anatomical Layers • Drag to Rotate</div>
            </div>

            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-lab-950/85 border border-cyan-500/25 px-3 py-2 backdrop-blur-md">
              <div className="flex flex-wrap gap-1.5">
                {(['skin', 'skeleton', 'muscles', 'circulatory', 'nervous'] as LayerId[]).map((layer) => (
                  <button
                    key={layer}
                    type="button"
                    onClick={() => setHeroLayers((prev) => ({ ...prev, [layer]: !prev[layer] }))}
                    className={`rounded-lg px-2 py-1 text-[10px] font-medium capitalize transition ${
                      heroLayers[layer]
                        ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
                        : 'bg-slate-800/70 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {layer}
                  </button>
                ))}
              </div>
              <Link
                to="/explorer"
                className="text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 flex items-center gap-1"
              >
                Full Explorer <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE STATISTICS PANEL */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Body Systems', value: `${BODY_SYSTEMS.length}`, sub: '100% Interactive', icon: Layers, color: 'text-cyan-300' },
          { label: 'Organs Explored', value: `${profile.exploredStructureIds.length} / ${ANATOMY_STRUCTURES.length}`, sub: 'Click in 3D to scan', icon: Compass, color: 'text-teal-300' },
          { label: 'Lessons Done', value: `${profile.completedLessonIds.length} / ${LESSONS.length}`, sub: `${mode.toUpperCase()} Mode`, icon: BookOpen, color: 'text-blue-300' },
          { label: 'XP Points', value: `${profile.xp}`, sub: `${profile.streakDays}-Day Streak`, icon: Zap, color: 'text-amber-300' },
          { label: 'Current Level', value: `Lv. ${currentLevel.level}`, sub: currentLevel.title, icon: Award, color: 'text-purple-300' },
        ].map((stat) => (
          <HoloCard key={stat.label} className="p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">{stat.label}</span>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            <div className="font-display text-2xl font-bold text-white">{stat.value}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{stat.sub}</div>
          </HoloCard>
        ))}
      </section>

      {/* 4. WELCOME & CONTINUE LEARNING + DAILY CHALLENGE */}
      <section className="grid lg:grid-cols-12 gap-6">
        <HoloCard className="lg:col-span-7 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                Welcome Back, {profile.displayName}
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                Continue Learning & Active Missions
              </h2>
            </div>
            <Link to="/labs" className="text-xs text-cyan-300 hover:underline flex items-center gap-1">
              <FlaskConical className="h-3.5 w-3.5" /> Enter Med Labs
            </Link>
          </div>

          <div className="space-y-3">
            {MISSIONS.slice(0, 4).map((m) => {
              const prog = Math.min(m.targetCount, profile.missionProgress[m.metric] || 0);
              const pct = Math.round((prog / m.targetCount) * 100);
              return (
                <div key={m.id} className="rounded-xl bg-slate-900/75 border border-slate-800 p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{m.title}</span>
                    <span className="font-mono text-cyan-300">
                      {prog}/{m.targetCount} (+{m.xpReward} XP)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{m.description}</p>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </HoloCard>

        {/* DAILY ANATOMY CHALLENGE */}
        <HoloCard className="lg:col-span-5 p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 px-2.5 py-0.5 text-[11px] font-mono text-amber-300">
                <Flame className="h-3.5 w-3.5" /> Daily Anatomy Challenge
              </span>
              <span className="text-xs font-mono text-cyan-300">+{dailyChallenge.xpReward} XP</span>
            </div>
            <h3 className="font-display text-lg font-bold text-white">{dailyChallenge.title}</h3>
            <p className="text-xs text-slate-200 leading-relaxed">{dailyChallenge.question}</p>

            <div className="space-y-2 pt-1">
              {dailyChallenge.options.map((opt, idx) => {
                const isSelected = dailyChoice === idx;
                const isCorrect = idx === dailyChallenge.correctIndex;
                let borderStyle = 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-cyan-400/50';
                if (dailySubmitted) {
                  if (isCorrect) borderStyle = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                  else if (isSelected) borderStyle = 'border-rose-400 bg-rose-500/20 text-rose-100';
                } else if (isSelected) {
                  borderStyle = 'border-cyan-400 bg-cyan-500/20 text-cyan-100';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={dailySubmitted}
                    onClick={() => setDailyChoice(idx)}
                    className={`w-full rounded-xl border px-3 py-2 text-left text-xs transition ${borderStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {dailySubmitted ? (
            <div className="rounded-xl bg-slate-900/90 border border-cyan-500/25 p-3 text-xs space-y-1">
              <div className="font-semibold text-white">
                {dailyChoice === dailyChallenge.correctIndex
                  ? `Correct! +${dailyChallenge.xpReward} XP earned.`
                  : 'Not quite — zero XP awarded for incorrect answers. Review below:'}
              </div>
              <p className="text-slate-300">{dailyChallenge.explanation}</p>
            </div>
          ) : (
            <GlowButton disabled={dailyChoice === null} onClick={handleDailySubmit} className="w-full">
              Verify Answer
            </GlowButton>
          )}
        </HoloCard>
      </section>

      {/* 5. EXPLORE ALL 12 BODY SYSTEMS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Explore All 12 Body Systems</h2>
            <p className="text-xs text-slate-400">
              Interactive 3D modules, physiological animations, diagrams, and quizzes ({mode.toUpperCase()} depth)
            </p>
          </div>
          <Link to="/systems" className="text-xs font-semibold text-cyan-300 hover:underline flex items-center gap-1">
            View Full Catalog <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {BODY_SYSTEMS.map((sys) => (
            <HoloCard
              key={sys.id}
              onClick={() => navigate(`/systems/${sys.id}`)}
              className="p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: sys.accentColor, boxShadow: `0 0 10px ${sys.accentColor}` }}
                  />
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-cyan-300">
                    {sys.badgeText}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-white">{sys.name}</h3>
                <p className="text-xs text-slate-300 line-clamp-2">{sys.overview[mode]}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] text-cyan-300">
                <span>{sys.keyStructures.length} Structures</span>
                <span>Open Module →</span>
              </div>
            </HoloCard>
          ))}
        </div>
      </section>

      {/* 6. RECENTLY EXPLORED, RECOMMENDED LESSONS & ACHIEVEMENT BADGES */}
      <section className="grid lg:grid-cols-3 gap-6">
        <HoloCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-white">Recently Explored Organs</h3>
            <Link to="/explorer" className="text-xs text-cyan-300 hover:underline">Scan More</Link>
          </div>
          {recentlyExplored.length === 0 ? (
            <p className="text-xs text-slate-400">
              No organs scanned yet. Click any glowing hotspot in the 3D Human Explorer to begin logging discoveries!
            </p>
          ) : (
            <div className="space-y-2">
              {recentlyExplored.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => navigate(`/explorer?structure=${s.id}`)}
                  className="w-full flex items-center justify-between rounded-xl bg-slate-900/80 border border-slate-800 px-3 py-2 text-left hover:border-cyan-400/50"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">{s.name}</div>
                    <div className="text-[11px] text-slate-400">{s.systemId.toUpperCase()}</div>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </button>
              ))}
            </div>
          )}
        </HoloCard>

        <HoloCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-white">Recommended Lessons</h3>
            <Link to="/learn" className="text-xs text-cyan-300 hover:underline">All Lessons</Link>
          </div>
          <div className="space-y-2">
            {recommendedLessons.map((lesson) => (
              <Link
                key={lesson.id}
                to="/learn"
                className="block rounded-xl bg-slate-900/80 border border-slate-800 px-3 py-2 hover:border-purple-400/50"
              >
                <div className="text-xs font-semibold text-white">{lesson.title}</div>
                <div className="text-[11px] text-slate-400">
                  {lesson.durationMinutes} min • +{lesson.xpReward} XP
                </div>
              </Link>
            ))}
          </div>
        </HoloCard>

        <HoloCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-white">Achievement Badges</h3>
            <Link to="/games" className="text-xs text-cyan-300 hover:underline flex items-center gap-1">
              <Gamepad2 className="h-3.5 w-3.5" /> Play Games
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {ACHIEVEMENT_BADGES.slice(0, 6).map((badge) => {
              const unlocked = profile.earnedBadgeIds.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-2.5 text-xs ${
                    unlocked
                      ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-100'
                      : 'bg-slate-900/60 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="font-semibold truncate">{badge.title}</div>
                  <div className="text-[10px]">{unlocked ? 'Unlocked' : badge.rarity}</div>
                </div>
              );
            })}
          </div>
        </HoloCard>
      </section>
    </div>
  );
};
