import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Sun,
  Moon,
  Box,
  Cpu,
  Gamepad2,
  BookOpen,
  User,
  FlaskConical,
  Menu,
  X,
  Layers,
} from 'lucide-react';
import { useLearning } from '../../context/LearningContext';
import { HumanverseLogo, ModeToggle } from '../ui/Primitives';

const NAV_ITEMS = [
  { to: '/', label: 'Command', icon: Cpu },
  { to: '/explorer', label: '3D Body', icon: Box },
  { to: '/systems', label: 'Systems', icon: Layers },
  { to: '/labs', label: 'Med Labs', icon: FlaskConical },
  { to: '/games', label: 'Games', icon: Gamepad2 },
  { to: '/learn', label: 'Learn', icon: BookOpen },
  { to: '/profile', label: 'Profile', icon: User },
];

export const TopLabBar: React.FC = () => {
  const {
    mode,
    setMode,
    theme,
    toggleTheme,
    profile,
    currentLevel,
    setSearchOpen,
    setTutorOpen,
    setAssetModalOpen,
    recentBanner,
    dismissBanner,
  } = useLearning();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-cyan-500/20 bg-lab-950/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
          <Link to="/" className="shrink-0">
            <HumanverseLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/40 shadow-holo'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-slate-900/80 border border-cyan-500/25 px-2.5 py-1.5 text-xs text-slate-300 hover:border-cyan-400/50 hover:text-white transition"
              title="Search Anatomy (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                Ctrl+K
              </kbd>
            </button>

            <div className="hidden md:block">
              <ModeToggle mode={mode} onChange={setMode} />
            </div>

            <button
              type="button"
              onClick={() => setTutorOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600/30 to-cyan-500/25 border border-purple-400/40 px-2.5 py-1.5 text-xs font-medium text-cyan-100 hover:border-cyan-300/70 transition"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              <span className="hidden sm:inline">AI Tutor</span>
            </button>

            <button
              type="button"
              onClick={() => setAssetModalOpen(true)}
              className="hidden xl:flex items-center gap-1 rounded-xl bg-slate-900/80 border border-slate-700/70 px-2.5 py-1.5 text-[11px] text-slate-300 hover:border-cyan-400/50"
              title="3D GLB Asset Manager"
            >
              <Box className="h-3.5 w-3.5 text-teal-400" />
              <span>3D Assets</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl bg-slate-900/80 border border-slate-700/70 p-1.5 text-slate-300 hover:text-cyan-300 hover:border-cyan-400/40"
              title="Toggle Dark / Light Theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/profile"
              className="hidden sm:flex items-center gap-1.5 rounded-xl bg-cyan-500/10 border border-cyan-400/30 px-2.5 py-1 text-xs"
            >
              <span className="font-mono font-semibold text-cyan-300">{profile.xp} XP</span>
              <span className="text-[10px] text-slate-400">Lv.{currentLevel.level}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden rounded-xl bg-slate-900/80 border border-slate-700 p-1.5 text-slate-200"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-cyan-500/20 bg-lab-950/95 px-4 py-3 space-y-3">
            <div className="flex items-center justify-between">
              <ModeToggle mode={mode} onChange={setMode} />
              <button
                type="button"
                onClick={() => {
                  setAssetModalOpen(true);
                  setMobileOpen(false);
                }}
                className="text-xs text-cyan-300 underline"
              >
                3D Assets
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
                      isActive ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40' : 'bg-slate-900/60 text-slate-300'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      {recentBanner && (
        <div className="no-print fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-cyan-400/50 bg-lab-900/95 px-4 py-3 shadow-holo-strong backdrop-blur-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-cyan-100">
            <Sparkles className="h-4 w-4 text-cyan-300 shrink-0" />
            <span>{recentBanner}</span>
          </div>
          <button type="button" onClick={dismissBanner} className="text-slate-400 hover:text-white text-xs">
            ✕
          </button>
        </div>
      )}
    </>
  );
};
