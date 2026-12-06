import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Bookmark,
  Box,
  Cpu,
  LogIn,
  LogOut,
  Play,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Zap,
} from 'lucide-react';
import { GlowButton, HoloCard } from '../components/ui/Primitives';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { ACHIEVEMENT_BADGES, MISSIONS } from '../data/gamesAndQuizzesData';
import { STRUCTURE_MAP } from '../data/structuresData';
import { QualityPreset } from '../types/anatomy';

export const ProfilePage: React.FC = () => {
  const {
    profile,
    currentLevel,
    qualityPreset,
    setQualityPreset,
    rememberSkipIntro,
    setRememberSkipIntro,
    replayIntro,
    setAssetModalOpen,
    resetProgress,
  } = useLearning();
  const { user, isGuest, supabaseReady, loading, authError, signIn, signUp, signOut, continueAsGuest } =
    useAuth();
  const navigate = useNavigate();

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const leaderboard = [
    { name: 'Dr. Elena Vance', xp: 2450, level: 'Lv.5 Anatomy Master' },
    { name: profile.displayName, xp: profile.xp, level: `Lv.${currentLevel.level} ${currentLevel.title}`, isYou: true },
    { name: 'Marcus Chen', xp: 940, level: 'Lv.3 Anatomy Apprentice' },
    { name: 'Priya Nair', xp: 520, level: 'Lv.2 Organ Discoverer' },
  ].sort((a, b) => b.xp - a.xp);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authTab === 'login') {
      await signIn(email, password);
    } else {
      await signUp(email, password, displayName || 'HUMANVERSE Student');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
            Student Profile, Sync & Rendering Preferences
          </div>
          <h1 className="font-display text-3xl font-bold text-white">{profile.displayName}</h1>
          <p className="text-xs text-slate-400">
            {user ? `Signed in as ${user.email}` : 'Guest Mode active (local persistence enabled)'} •{' '}
            {supabaseReady ? 'Supabase Cloud Connected' : 'Offline / Local Demo Mode'}
          </p>
        </div>

        <div className="flex gap-2">
          <GlowButton variant="secondary" size="sm" onClick={() => setAssetModalOpen(true)}>
            <Box className="h-3.5 w-3.5" /> 3D Asset Manifest
          </GlowButton>
          <GlowButton variant="ghost" size="sm" onClick={resetProgress}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset Local Progress
          </GlowButton>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Account & Supabase Auth */}
        <HoloCard className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-cyan-400" /> Account & Cloud Sync
            </h2>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-mono text-cyan-300">
              {isGuest ? 'Guest' : 'Verified'}
            </span>
          </div>

          {user ? (
            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 p-3 text-emerald-100 flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-emerald-400" />
                <span>Progress, XP, bookmarks, and quiz scores sync securely via RLS policies.</span>
              </div>
              <GlowButton variant="ghost" onClick={signOut} className="w-full">
                <LogOut className="h-4 w-4" /> Sign Out
              </GlowButton>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className={`flex-1 rounded-lg py-1.5 font-semibold ${
                    authTab === 'login' ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('register')}
                  className={`flex-1 rounded-lg py-1.5 font-semibold ${
                    authTab === 'register' ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Register
                </button>
              </div>

              {authTab === 'register' && (
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Display Name"
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
                />
              )}
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                required
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              />
              {authError && <p className="text-xs text-amber-300">{authError}</p>}

              <GlowButton type="submit" disabled={loading} className="w-full">
                <LogIn className="h-4 w-4" /> {authTab === 'login' ? 'Sign In' : 'Create Account'}
              </GlowButton>
              <button
                type="button"
                onClick={() => continueAsGuest('Guest Cadet')}
                className="w-full text-center text-xs text-slate-400 hover:text-cyan-300 pt-1"
              >
                Continue in Guest Mode
              </button>
            </form>
          )}

          {/* Performance Quality Selector */}
          <div className="border-t border-slate-800 pt-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Cpu className="h-4 w-4 text-cyan-400" /> 3D Rendering Quality Preset
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {(['high', 'balanced', 'performance'] as QualityPreset[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQualityPreset(q)}
                  className={`rounded-xl border py-2 capitalize ${
                    qualityPreset === q
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {q === 'performance' ? 'Low / Mobile' : q}
                </button>
              ))}
            </div>
          </div>

          {/* Cinematic Intro Animation Settings */}
          <div className="border-t border-slate-800 pt-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">Cinematic Intro Portal</span>
              <GlowButton variant="secondary" size="sm" onClick={replayIntro}>
                <Play className="h-3.5 w-3.5" /> Replay Intro
              </GlowButton>
            </div>
            <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
              <span>Show intro animation on startup</span>
              <input
                type="checkbox"
                checked={!rememberSkipIntro}
                onChange={(e) => setRememberSkipIntro(!e.target.checked)}
                className="accent-cyan-400"
              />
            </label>
          </div>
        </HoloCard>

        {/* Level, Leaderboard & Bookmarks */}
        <div className="lg:col-span-7 space-y-6">
          <HoloCard className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-mono text-cyan-300 uppercase">Level {currentLevel.level}</div>
                <h2 className="font-display text-2xl font-bold text-white">{currentLevel.title}</h2>
              </div>
              <div className="text-right">
                <div className="font-mono text-2xl font-bold text-amber-300 flex items-center gap-1">
                  <Zap className="h-5 w-5" /> {profile.xp} XP
                </div>
                <div className="text-[11px] text-slate-400">
                  {currentLevel.nextXp ? `${currentLevel.nextXp - profile.xp} XP to next level` : 'Max Rank Achieved'}
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              <div>
                <h3 className="text-xs font-semibold text-white mb-2 flex items-center gap-1.5">
                  <Bookmark className="h-3.5 w-3.5 text-amber-300" /> Bookmarked Structures
                </h3>
                <div className="space-y-1.5">
                  {profile.bookmarkedIds.map((bid) => {
                    const s = STRUCTURE_MAP[bid];
                    if (!s) return null;
                    return (
                      <button
                        key={bid}
                        type="button"
                        onClick={() => navigate(`/explorer?structure=${bid}`)}
                        className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-left text-xs text-slate-200 hover:border-cyan-400"
                      >
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-white mb-2 flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-purple-300" /> Lab Leaderboard
                </h3>
                <div className="space-y-1.5">
                  {leaderboard.map((row, idx) => (
                    <div
                      key={row.name}
                      className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-xs ${
                        row.isYou
                          ? 'bg-cyan-500/20 border border-cyan-400/50 text-white font-semibold'
                          : 'bg-slate-900 border border-slate-800 text-slate-300'
                      }`}
                    >
                      <span>#{idx + 1} {row.name}</span>
                      <span className="font-mono text-cyan-300">{row.xp} XP</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </HoloCard>

          <HoloCard className="p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">All Achievement Badges & Missions</h2>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {ACHIEVEMENT_BADGES.map((b) => {
                const earned = profile.earnedBadgeIds.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`rounded-xl border p-3 text-xs ${
                      earned
                        ? 'bg-cyan-500/15 border-cyan-400/45 text-cyan-100'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="flex justify-between font-semibold">
                      <span>{b.title}</span>
                      <span>{earned ? 'Unlocked' : `+${b.xpBonus} XP`}</span>
                    </div>
                    <p className="text-[11px] opacity-80 mt-1">{b.description}</p>
                  </div>
                );
              })}
            </div>
            <div className="text-[11px] text-slate-400 pt-2">
              Completed Missions: {MISSIONS.filter((m) => (profile.missionProgress[m.metric] || 0) >= m.targetCount).length}/{MISSIONS.length}
            </div>
          </HoloCard>
        </div>
      </div>
    </div>
  );
};
