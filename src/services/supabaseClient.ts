import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

export async function syncProgressToSupabase(
  userId: string,
  payload: {
    xp: number;
    currentLevel: number;
    streakDays: number;
    preferredMode: 'school' | 'college';
    displayName: string;
  }
) {
  if (!supabase) return;
  await supabase.from('profiles').upsert({
    id: userId,
    display_name: payload.displayName,
    preferred_mode: payload.preferredMode,
    xp: payload.xp,
    current_level: payload.currentLevel,
    streak_days: payload.streakDays,
    last_active_date: new Date().toISOString().slice(0, 10),
    updated_at: new Date().toISOString(),
  });
}

export async function recordQuizAttempt(
  userId: string | null,
  attempt: {
    quizId: string;
    systemId: string;
    score: number;
    totalQuestions: number;
    xpAwarded: number;
    difficulty: string;
  }
) {
  if (!supabase || !userId) return;
  await supabase.from('quiz_attempts').insert({
    user_id: userId,
    quiz_id: attempt.quizId,
    system_id: attempt.systemId,
    score: attempt.score,
    total_questions: attempt.totalQuestions,
    xp_awarded: attempt.xpAwarded,
    difficulty: attempt.difficulty,
  });
}

export async function toggleBookmarkInSupabase(
  userId: string | null,
  structureId: string,
  add: boolean
) {
  if (!supabase || !userId) return;
  if (add) {
    await supabase.from('user_bookmarks').upsert({ user_id: userId, structure_id: structureId });
  } else {
    await supabase.from('user_bookmarks').delete().eq('user_id', userId).eq('structure_id', structureId);
  }
}
