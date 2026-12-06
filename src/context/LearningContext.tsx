import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ACHIEVEMENT_BADGES, LEVELS, MISSIONS } from '../data/gamesAndQuizzesData';
import { ANATOMY_STRUCTURES } from '../data/structuresData';
import { LearningMode, QualityPreset, UserProfile } from '../types/anatomy';
import { recordQuizAttempt, syncProgressToSupabase, toggleBookmarkInSupabase } from '../services/supabaseClient';

const STORAGE_KEY = 'humanverse_profile_v1';
const SETTINGS_KEY = 'humanverse_settings_v1';
const SKIP_INTRO_KEY = 'humanverse_skip_intro_v1';

const DEFAULT_PROFILE: UserProfile = {
  id: 'guest-local',
  displayName: 'Explorer Cadets',
  role: 'guest',
  xp: 0,
  streakDays: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  exploredStructureIds: [],
  completedLessonIds: [],
  passedQuizIds: [],
  earnedBadgeIds: ['badge-first-scan'],
  bookmarkedIds: ['heart', 'brain-cerebrum'],
  searchHistory: ['Heart', 'Femur', 'Brainstem'],
  missionProgress: {
    organs_explored: 0,
    bones_discovered: 0,
    blood_trace: 0,
    brain_lobes: 0,
    nerves_identified: 0,
    digestive_complete: 0,
    quizzes_passed: 0,
  },
};

interface LearningContextValue {
  profile: UserProfile;
  mode: LearningMode;
  setMode: (m: LearningMode) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  qualityPreset: QualityPreset;
  setQualityPreset: (q: QualityPreset) => void;
  currentLevel: { level: number; title: string; minXp: number; nextXp: number | null };
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  isTutorOpen: boolean;
  setTutorOpen: (open: boolean) => void;
  tutorContext: string;
  setTutorContext: (ctx: string) => void;
  isAssetModalOpen: boolean;
  setAssetModalOpen: (open: boolean) => void;
  showIntro: boolean;
  rememberSkipIntro: boolean;
  setRememberSkipIntro: (skip: boolean) => void;
  completeIntro: (rememberChoice: boolean) => void;
  replayIntro: () => void;
  activeUserId: string | null;
  setActiveUserId: (id: string | null, displayName?: string, email?: string) => void;
  markStructureExplored: (structureId: string) => void;
  markMissionEvent: (metric: keyof UserProfile['missionProgress'], value?: number, increment?: boolean) => void;
  completeLesson: (lessonId: string, xpReward: number) => void;
  recordCorrectQuizAnswer: (quizId: string, systemId: string, difficulty: string, xpReward: number) => void;
  awardGameXp: (gameId: string, xp: number) => void;
  toggleBookmark: (structureId: string) => void;
  addSearchHistory: (query: string) => void;
  resetProgress: () => void;
  recentBanner: string | null;
  dismissBanner: () => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_PROFILE;
  });

  const [mode, setModeState] = useState<LearningMode>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) return JSON.parse(saved).mode || 'school';
    } catch {
      // ignore
    }
    return 'school';
  });

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) return JSON.parse(saved).theme || 'dark';
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [qualityPreset, setQualityPresetState] = useState<QualityPreset>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) return JSON.parse(saved).qualityPreset || 'high';
    } catch {
      // ignore
    }
    return 'high';
  });

  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isTutorOpen, setTutorOpen] = useState(false);
  const [tutorContext, setTutorContext] = useState('Human Body Overview');
  const [isAssetModalOpen, setAssetModalOpen] = useState(false);
  const [rememberSkipIntro, setRememberSkipIntroState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SKIP_INTRO_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SKIP_INTRO_KEY) !== 'true';
    } catch {
      return true;
    }
  });
  const [activeUserId, setActiveUserIdState] = useState<string | null>(null);
  const [recentBanner, setRecentBanner] = useState<string | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
      html.classList.remove('light');
    } else {
      html.classList.remove('dark');
      html.classList.add('light');
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ mode, theme, qualityPreset }));
    } catch {
      // ignore
    }
  }, [mode, theme, qualityPreset]);

  // Global Cmd/Ctrl+K search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const currentLevel = useMemo(() => {
    let cur = LEVELS[0];
    let nextXp: number | null = LEVELS[1]?.minXp ?? null;
    for (let i = 0; i < LEVELS.length; i++) {
      if (profile.xp >= LEVELS[i].minXp) {
        cur = LEVELS[i];
        nextXp = LEVELS[i + 1]?.minXp ?? null;
      }
    }
    return { ...cur, nextXp };
  }, [profile.xp]);

  // Sync to Supabase when authenticated
  useEffect(() => {
    if (activeUserId) {
      syncProgressToSupabase(activeUserId, {
        xp: profile.xp,
        currentLevel: currentLevel.level,
        streakDays: profile.streakDays,
        preferredMode: mode,
        displayName: profile.displayName,
      }).catch(() => undefined);
    }
  }, [activeUserId, profile.xp, currentLevel.level, profile.streakDays, mode, profile.displayName]);

  const setActiveUserId = useCallback((id: string | null, displayName?: string, email?: string) => {
    setActiveUserIdState(id);
    if (id) {
      setProfile((prev) => ({
        ...prev,
        id,
        email,
        displayName: displayName || prev.displayName,
        role: mode === 'college' ? 'college_student' : 'school_student',
      }));
    } else {
      setProfile((prev) => ({ ...prev, id: 'guest-local', role: 'guest', email: undefined }));
    }
  }, [mode]);

  const checkAndAwardBadges = useCallback((next: UserProfile): UserProfile => {
    const badges = new Set(next.earnedBadgeIds);
    let bonusXp = 0;
    const newlyUnlocked: string[] = [];

    for (const mission of MISSIONS) {
      const progress = next.missionProgress[mission.metric] || 0;
      if (progress >= mission.targetCount && !badges.has(mission.badgeId)) {
        badges.add(mission.badgeId);
        const badgeObj = ACHIEVEMENT_BADGES.find((b) => b.id === mission.badgeId);
        bonusXp += mission.xpReward + (badgeObj?.xpBonus || 0);
        newlyUnlocked.push(badgeObj?.title || mission.title);
      }
    }

    if (next.passedQuizIds.length >= 5 && !badges.has('badge-anatomy-master')) {
      badges.add('badge-anatomy-master');
      bonusXp += 250;
      newlyUnlocked.push('HUMANVERSE Scholar');
    }

    if (newlyUnlocked.length > 0) {
      setRecentBanner(`Achievement Unlocked: ${newlyUnlocked.join(', ')} (+${bonusXp} XP)`);
      return {
        ...next,
        xp: next.xp + bonusXp,
        earnedBadgeIds: Array.from(badges),
      };
    }
    return next;
  }, []);

  const markStructureExplored = useCallback(
    (structureId: string) => {
      setProfile((prev) => {
        const already = prev.exploredStructureIds.includes(structureId);
        const explored = already ? prev.exploredStructureIds : [structureId, ...prev.exploredStructureIds];
        const xpGain = already ? 0 : 25;

        const boneIds = ['skull-cranium', 'mandible', 'vertebral-column', 'rib-cage-sternum', 'clavicle-scapula', 'humerus-radius-ulna', 'pelvis', 'femur', 'patella-tibia-fibula'];
        const digIds = ['stomach', 'liver-gallbladder-pancreas', 'intestines'];
        const bonesCount = explored.filter((id) => boneIds.includes(id)).length;
        const digCount = explored.filter((id) => digIds.includes(id)).length;
        const validExploredCount = explored.filter((id) => ANATOMY_STRUCTURES.some((s) => s.id === id)).length;

        const next: UserProfile = {
          ...prev,
          xp: prev.xp + xpGain,
          exploredStructureIds: explored,
          missionProgress: {
            ...prev.missionProgress,
            organs_explored: validExploredCount,
            bones_discovered: bonesCount,
            digestive_complete: digCount,
            nerves_identified: explored.includes('spinal-cord-nerves')
              ? Math.max(prev.missionProgress.nerves_identified || 0, 1)
              : prev.missionProgress.nerves_identified || 0,
          },
        };
        return checkAndAwardBadges(next);
      });
    },
    [checkAndAwardBadges]
  );

  const markMissionEvent = useCallback(
    (metric: keyof UserProfile['missionProgress'], value = 1, increment = false) => {
      setProfile((prev) => {
        const current = prev.missionProgress[metric] || 0;
        const nextVal = increment ? current + value : Math.max(current, value);
        if (nextVal === current) return prev;
        return checkAndAwardBadges({
          ...prev,
          missionProgress: {
            ...prev.missionProgress,
            [metric]: nextVal,
          },
        });
      });
    },
    [checkAndAwardBadges]
  );

  const completeLesson = useCallback(
    (lessonId: string, xpReward: number) => {
      setProfile((prev) => {
        if (prev.completedLessonIds.includes(lessonId)) return prev;
        setRecentBanner(`Lesson Completed! +${xpReward} XP`);
        return checkAndAwardBadges({
          ...prev,
          xp: prev.xp + xpReward,
          completedLessonIds: [...prev.completedLessonIds, lessonId],
        });
      });
    },
    [checkAndAwardBadges]
  );

  const recordCorrectQuizAnswer = useCallback(
    (quizId: string, systemId: string, difficulty: string, xpReward: number) => {
      // Strictly reward ONLY verified correct answers (Rule: Do not reward incorrect answers)
      setProfile((prev) => {
        const firstTime = !prev.passedQuizIds.includes(quizId);
        const awarded = firstTime ? xpReward : 0;
        if (awarded > 0) {
          recordQuizAttempt(activeUserId, {
            quizId,
            systemId,
            score: 1,
            totalQuestions: 1,
            xpAwarded: awarded,
            difficulty,
          }).catch(() => undefined);
        }
        const nextIds = firstTime ? [...prev.passedQuizIds, quizId] : prev.passedQuizIds;
        return checkAndAwardBadges({
          ...prev,
          xp: prev.xp + awarded,
          passedQuizIds: nextIds,
          missionProgress: {
            ...prev.missionProgress,
            quizzes_passed: nextIds.length,
          },
        });
      });
    },
    [activeUserId, checkAndAwardBadges]
  );

  const awardGameXp = useCallback(
    (gameId: string, xp: number) => {
      if (xp <= 0) return; // Never reward 0 or incorrect runs
      setProfile((prev) => {
        setRecentBanner(`Game Victory (${gameId}): +${xp} XP`);
        return checkAndAwardBadges({
          ...prev,
          xp: prev.xp + xp,
        });
      });
    },
    [checkAndAwardBadges]
  );

  const toggleBookmark = useCallback(
    (structureId: string) => {
      setProfile((prev) => {
        const exists = prev.bookmarkedIds.includes(structureId);
        toggleBookmarkInSupabase(activeUserId, structureId, !exists).catch(() => undefined);
        return {
          ...prev,
          bookmarkedIds: exists
            ? prev.bookmarkedIds.filter((id) => id !== structureId)
            : [structureId, ...prev.bookmarkedIds],
        };
      });
    },
    [activeUserId]
  );

  const addSearchHistory = useCallback((query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setProfile((prev) => ({
      ...prev,
      searchHistory: [clean, ...prev.searchHistory.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 12),
    }));
  }, []);

  const setRememberSkipIntro = useCallback((skip: boolean) => {
    setRememberSkipIntroState(skip);
    try {
      localStorage.setItem(SKIP_INTRO_KEY, skip ? 'true' : 'false');
    } catch {
      // ignore
    }
  }, []);

  const completeIntro = useCallback(
    (rememberChoice: boolean) => {
      if (rememberChoice) {
        setRememberSkipIntro(true);
      }
      setShowIntro(false);
    },
    [setRememberSkipIntro]
  );

  const replayIntro = useCallback(() => {
    setShowIntro(true);
  }, []);

  const resetProgress = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const value: LearningContextValue = {
    profile,
    mode,
    setMode: setModeState,
    theme,
    toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    qualityPreset,
    setQualityPreset: setQualityPresetState,
    currentLevel,
    isSearchOpen,
    setSearchOpen,
    isTutorOpen,
    setTutorOpen,
    tutorContext,
    setTutorContext,
    isAssetModalOpen,
    setAssetModalOpen,
    showIntro,
    rememberSkipIntro,
    setRememberSkipIntro,
    completeIntro,
    replayIntro,
    activeUserId,
    setActiveUserId,
    markStructureExplored,
    markMissionEvent,
    completeLesson,
    recordCorrectQuizAnswer,
    awardGameXp,
    toggleBookmark,
    addSearchHistory,
    resetProgress,
    recentBanner,
    dismissBanner: () => setRecentBanner(null),
  };

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
};

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used inside LearningProvider');
  return ctx;
}
