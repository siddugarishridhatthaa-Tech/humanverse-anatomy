import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Activity, Bone, Brain, Dna, HeartPulse, Sparkles, ArrowRight, SkipForward } from 'lucide-react';

export interface IntroScreenProps {
  isOpen: boolean;
  onComplete: (rememberChoice: boolean) => void;
  defaultRemember?: boolean;
  videoSrc?: string;
}

const FLOATING_SYMBOLS = [
  { Icon: Brain, label: 'NEURAL', x: '-36%', y: '-28%', delay: 0.9 },
  { Icon: HeartPulse, label: 'CARDIAC', x: '36%', y: '-24%', delay: 1.05 },
  { Icon: Dna, label: 'GENOME', x: '-40%', y: '20%', delay: 1.15 },
  { Icon: Bone, label: 'SKELETAL', x: '38%', y: '22%', delay: 1.25 },
  { Icon: Activity, label: 'VITALS', x: '0%', y: '-42%', delay: 1.35 },
];

export const IntroScreen: React.FC<IntroScreenProps> = ({
  isOpen,
  onComplete,
  defaultRemember = false,
  videoSrc,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<1 | 2 | 3 | 4>(prefersReducedMotion ? 4 : 1);
  const [progress, setProgress] = useState(prefersReducedMotion ? 100 : 0);
  const [rememberChoice, setRememberChoice] = useState(defaultRemember);
  const rememberRef = React.useRef(defaultRemember);
  rememberRef.current = rememberChoice;
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 96 + 2}%`,
        top: `${(i * 53 + 7) % 92 + 4}%`,
        size: (i % 3) + 2,
        duration: 2.2 + (i % 5) * 0.45,
        delay: (i % 6) * 0.14,
      })),
    []
  );

  // Preload optional short WebM asset without ever blocking the intro
  useEffect(() => {
    if (!videoSrc || !isOpen) return;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'video';
    link.href = videoSrc;
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, [videoSrc, isOpen]);

  // 4-second choreographed timeline (respects reduced motion)
  useEffect(() => {
    if (!isOpen) return;

    if (prefersReducedMotion) {
      setPhase(4);
      setProgress(100);
      return;
    }

    setPhase(1);
    setProgress(4);

    const t1 = window.setTimeout(() => setPhase(2), 900);
    const t2 = window.setTimeout(() => setPhase(3), 1900);
    const t3 = window.setTimeout(() => setPhase(4), 2900);
    const tAutoProceed = window.setTimeout(() => {
      onComplete(rememberRef.current);
    }, 4350);

    const start = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / 3900) * 100));
      setProgress(pct);
      if (elapsed < 3950) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(tAutoProceed);
      cancelAnimationFrame(rafId);
    };
  }, [isOpen, prefersReducedMotion]);

  // Keep latest rememberChoice accessible if user toggles checkbox right before auto-exit
  const handleExit = () => {
    onComplete(rememberChoice);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="humanverse-intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.65, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#02050d] text-slate-100 select-none"
          role="dialog"
          aria-modal="true"
          aria-label="HUMANVERSE Laboratory Intro"
        >
          {/* Optional preloaded WebM background with zero-block fallback */}
          {videoSrc && !videoFailed && !prefersReducedMotion && (
            <video
              src={videoSrc}
              autoPlay
              muted
              playsInline
              preload="auto"
              onCanPlay={() => setVideoReady(true)}
              onError={() => setVideoFailed(true)}
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                videoReady ? 'opacity-30' : 'opacity-0'
              }`}
            />
          )}

          {/* Deep Laboratory Radial Lighting & Grid */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 46%, rgba(0, 240, 255, 0.16) 0%, rgba(37, 99, 235, 0.10) 32%, rgba(2, 5, 13, 0.98) 72%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(0,240,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,240,255,0.08) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />

          {/* Light Rays (0-1s activation) */}
          {!prefersReducedMotion && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: [0.15, 0.45, 0.3], scale: [0.85, 1.08, 1] }}
              transition={{ duration: 3.6, ease: 'easeOut' }}
              className="pointer-events-none absolute h-[620px] w-[620px] rounded-full blur-3xl"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent, rgba(0,240,255,0.22), transparent 35%, rgba(59,130,246,0.26), transparent 70%, rgba(139,92,246,0.2))',
              }}
            />
          )}

          {/* Animated Energy Particles */}
          {!prefersReducedMotion &&
            particles.map((p) => (
              <motion.span
                key={p.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: [0, 0.85, 0], y: [-12, -55] }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
                className="pointer-events-none absolute rounded-full bg-cyan-300 shadow-[0_0_10px_#00f0ff]"
              />
            ))}

          {/* Top Bar: Lab Telemetry & Skip Intro */}
          <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
            <div className="flex items-center gap-2 rounded-full border border-cyan-500/30 bg-slate-950/70 px-3 py-1 text-[11px] font-mono text-cyan-300 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              BIO-PORTAL INITIALIZATION
            </div>

            <button
              type="button"
              onClick={handleExit}
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-slate-950/80 px-3.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 hover:border-cyan-300 transition backdrop-blur-md"
            >
              <span>SKIP INTRO</span>
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Center Stage: Portal + Holographic Body + Logo + CTA */}
          <div className="relative z-10 flex flex-col items-center px-4 text-center max-w-2xl w-full">
            {/* Glowing Circular Portal & Holographic Human Anatomy */}
            <div className="relative flex h-64 w-64 sm:h-72 sm:w-72 items-center justify-center mb-5">
              {/* Outer & Inner Rotating Holographic Rings */}
              <motion.div
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  rotate: prefersReducedMotion ? 0 : 360,
                }}
                transition={{
                  opacity: { duration: 0.6 },
                  scale: { duration: 0.8, ease: 'easeOut' },
                  rotate: { duration: 14, repeat: Infinity, ease: 'linear' },
                }}
                className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400/50 shadow-[0_0_45px_rgba(0,240,255,0.28)]"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.55 }}
                animate={{
                  opacity: 0.85,
                  scale: 1,
                  rotate: prefersReducedMotion ? 0 : -360,
                }}
                transition={{
                  opacity: { duration: 0.7 },
                  scale: { duration: 0.9, ease: 'easeOut' },
                  rotate: { duration: 10, repeat: Infinity, ease: 'linear' },
                }}
                className="absolute inset-4 rounded-full border border-blue-400/60 shadow-[inset_0_0_32px_rgba(59,130,246,0.35)]"
              />

              <div className="absolute inset-8 rounded-full bg-gradient-to-b from-cyan-500/10 via-blue-600/10 to-purple-600/15 border border-cyan-300/25 backdrop-blur-sm" />

              {/* Floating Anatomical Symbols */}
              {phase >= 2 &&
                FLOATING_SYMBOLS.map(({ Icon, label, x, y, delay }) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{
                      opacity: 0.9,
                      scale: 1,
                      y: prefersReducedMotion ? 0 : [0, -5, 0],
                    }}
                    transition={{
                      opacity: { duration: 0.4, delay: prefersReducedMotion ? 0 : delay - 0.8 },
                      scale: { duration: 0.4, delay: prefersReducedMotion ? 0 : delay - 0.8 },
                      y: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
                    }}
                    style={{ transform: `translate(${x}, ${y})` }}
                    className="absolute hidden sm:flex items-center gap-1 rounded-full border border-cyan-400/35 bg-slate-950/85 px-2 py-0.5 text-[9px] font-mono text-cyan-200 shadow-lg"
                  >
                    <Icon className="h-3 w-3 text-cyan-300" />
                    <span>{label}</span>
                  </motion.div>
                ))}

              {/* Holographic Human Silhouette + Glowing Internal Organs (1-2s reveal) */}
              <motion.svg
                viewBox="0 0 200 260"
                className="relative z-10 h-52 w-44 sm:h-56 sm:w-48 drop-shadow-[0_0_18px_rgba(0,240,255,0.45)]"
                initial={{ opacity: 0, scale: 0.86 }}
                animate={{ opacity: phase >= 2 ? 1 : 0.15, scale: phase >= 2 ? 1 : 0.9 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                fill="none"
              >
                <defs>
                  <linearGradient id="holoBodyGrad" x1="100" y1="10" x2="100" y2="250" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.9" />
                    <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.8" />
                  </linearGradient>
                </defs>

                {/* Head & Body Hologram Contour */}
                <circle cx="100" cy="36" r="21" stroke="url(#holoBodyGrad)" strokeWidth="2.2" />
                <path
                  d="M64 78 C64 62, 136 62, 136 78 L148 140 L134 143 L127 98 L124 162 L132 242 L114 242 L103 174 L97 174 L86 242 L68 242 L76 162 L73 98 L66 143 L52 140 Z"
                  stroke="url(#holoBodyGrad)"
                  strokeWidth="2.2"
                  fill="rgba(0, 240, 255, 0.06)"
                  strokeLinejoin="round"
                />

                {/* Glowing Brain */}
                <motion.ellipse
                  cx="100"
                  cy="32"
                  rx="13"
                  ry="9.5"
                  fill="rgba(168, 85, 247, 0.45)"
                  stroke="#c084fc"
                  strokeWidth="1.5"
                  animate={prefersReducedMotion ? undefined : { opacity: [0.65, 1, 0.65] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                />

                {/* Glowing Spinal Neural Axis */}
                <line x1="100" y1="46" x2="100" y2="155" stroke="#22d3ee" strokeWidth="2" strokeDasharray="3 3" />

                {/* Glowing Lungs */}
                <ellipse cx="86" cy="98" rx="11" ry="18" fill="rgba(56, 189, 248, 0.25)" stroke="#38bdf8" strokeWidth="1.4" />
                <ellipse cx="114" cy="98" rx="11" ry="18" fill="rgba(56, 189, 248, 0.25)" stroke="#38bdf8" strokeWidth="1.4" />

                {/* Pulsing Glowing Heart */}
                <motion.circle
                  cx="105"
                  cy="99"
                  r="7.5"
                  fill="rgba(244, 63, 94, 0.78)"
                  stroke="#fda4af"
                  strokeWidth="1.5"
                  animate={prefersReducedMotion ? undefined : { scale: [1, 1.22, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                />

                {/* Digestive / Core Energy Nodes */}
                <ellipse cx="100" cy="134" rx="14" ry="9" fill="rgba(20, 184, 166, 0.28)" stroke="#2dd4bf" strokeWidth="1.3" />
              </motion.svg>
            </div>

            {/* 2–3s: Reveal HUMANVERSE Logo + Tagline */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: phase >= 3 ? 1 : 0, y: phase >= 3 ? 0 : 14 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="space-y-2 mb-5"
            >
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[0.18em] bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(0,240,255,0.45)]">
                HUMANVERSE
              </h1>
              <p className="font-mono text-[11px] sm:text-xs tracking-[0.22em] text-cyan-200/90 uppercase">
                ENTER THE HUMAN BODY. DISCOVER THE SCIENCE OF LIFE.
              </p>
            </motion.div>

            {/* 3–4s: Animated Loading Progress Bar & ENTER HUMANVERSE Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: phase >= 3 ? 1 : 0, y: phase >= 3 ? 0 : 10 }}
              transition={{ duration: 0.45 }}
              className="w-full max-w-sm space-y-4"
            >
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono text-cyan-300/80">
                  <span>CALIBRATING 3D ANATOMY ENGINE</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900 border border-cyan-500/25">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 shadow-[0_0_12px_#00f0ff] transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: phase >= 4 ? 1 : 0.7, scale: phase >= 4 ? 1 : 0.96 }}
                transition={{ duration: 0.35 }}
                className="flex flex-col items-center gap-3"
              >
                <button
                  type="button"
                  onClick={handleExit}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-7 py-3 text-sm font-bold tracking-wider text-white border border-cyan-300/50 shadow-[0_0_32px_rgba(0,240,255,0.45)] hover:brightness-110 active:scale-[0.98] transition"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>ENTER HUMANVERSE</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <label className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberChoice}
                    onChange={(e) => setRememberChoice(e.target.checked)}
                    className="rounded border-slate-600 bg-slate-900 accent-cyan-400"
                  />
                  <span>Remember my choice (skip intro on future visits)</span>
                </label>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
