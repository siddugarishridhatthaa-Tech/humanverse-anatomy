-- HUMANVERSE Complete PostgreSQL + Supabase Schema
-- Execute via Supabase SQL Editor or `supabase db push`

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. User Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Anatomy Explorer',
  role TEXT NOT NULL DEFAULT 'school_student' CHECK (role IN ('school_student', 'college_student', 'educator')),
  preferred_mode TEXT NOT NULL DEFAULT 'school' CHECK (preferred_mode IN ('school', 'college')),
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  current_level INTEGER NOT NULL DEFAULT 1 CHECK (current_level >= 1),
  streak_days INTEGER NOT NULL DEFAULT 1 CHECK (streak_days >= 0),
  last_active_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Public Anatomy Systems Catalog
CREATE TABLE IF NOT EXISTS public.anatomy_systems (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  layer_id TEXT NOT NULL,
  description_school TEXT NOT NULL,
  description_college TEXT NOT NULL,
  model_id TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Public Anatomy Structures Catalog
CREATE TABLE IF NOT EXISTS public.anatomy_structures (
  id TEXT PRIMARY KEY,
  system_id TEXT NOT NULL REFERENCES public.anatomy_systems(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  latin_name TEXT,
  location TEXT NOT NULL,
  functions_school TEXT NOT NULL,
  functions_college TEXT NOT NULL,
  model_id TEXT NOT NULL,
  mesh_names TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Public Lessons
CREATE TABLE IF NOT EXISTS public.lessons (
  id TEXT PRIMARY KEY,
  system_id TEXT NOT NULL REFERENCES public.anatomy_systems(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  unlock_level INTEGER NOT NULL DEFAULT 1,
  xp_reward INTEGER NOT NULL DEFAULT 50,
  summary_school TEXT NOT NULL,
  summary_college TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Public Quiz Questions
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id TEXT PRIMARY KEY,
  system_id TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  xp_reward INTEGER NOT NULL DEFAULT 25
);

-- 6. User Quiz Attempts (Private)
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_id TEXT NOT NULL,
  system_id TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0),
  total_questions INTEGER NOT NULL CHECK (total_questions > 0),
  xp_awarded INTEGER NOT NULL DEFAULT 0 CHECK (xp_awarded >= 0),
  difficulty TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. User Learning Progress (Private)
CREATE TABLE IF NOT EXISTS public.user_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('structure', 'lesson', 'system', 'lab', 'game')),
  item_id TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, item_type, item_id)
);

-- 8. User Achievements (Private)
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, badge_id)
);

-- 9. User Bookmarks (Private)
CREATE TABLE IF NOT EXISTS public.user_bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  structure_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, structure_id)
);

-- 10. Learning Sessions / History (Private)
CREATE TABLE IF NOT EXISTS public.learning_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  route TEXT NOT NULL,
  structure_or_system TEXT,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_structures_system ON public.anatomy_structures(system_id);
CREATE INDEX IF NOT EXISTS idx_structures_name ON public.anatomy_structures USING GIN (to_tsvector('english', name));
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user ON public.quiz_attempts(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_progress_user ON public.user_progress(user_id, item_type);
CREATE INDEX IF NOT EXISTS idx_user_bookmarks_user ON public.user_bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_sessions_user ON public.learning_sessions(user_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anatomy_systems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anatomy_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_sessions ENABLE ROW LEVEL SECURITY;

-- Public Read Policies for Educational Content
CREATE POLICY "Public read anatomy_systems" ON public.anatomy_systems FOR SELECT USING (true);
CREATE POLICY "Public read anatomy_structures" ON public.anatomy_structures FOR SELECT USING (true);
CREATE POLICY "Public read lessons" ON public.lessons FOR SELECT USING (true);
CREATE POLICY "Public read quiz_questions" ON public.quiz_questions FOR SELECT USING (true);

-- Private User Policies (Strictly scoped to auth.uid())
CREATE POLICY "Users manage own profile" ON public.profiles
  FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "Users manage own quiz_attempts" ON public.quiz_attempts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own user_progress" ON public.user_progress
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own user_achievements" ON public.user_achievements
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own user_bookmarks" ON public.user_bookmarks
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own learning_sessions" ON public.learning_sessions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Seed Core 12 Anatomy Systems
INSERT INTO public.anatomy_systems (id, name, layer_id, description_school, description_college, model_id, sort_order)
VALUES
  ('skeletal', 'Skeletal System', 'skeleton', '206 bones supporting and protecting your body.', 'Axial (80) and appendicular (126) skeleton for leverage, mineral storage, and hematopoiesis.', 'skeleton_full', 1),
  ('muscular', 'Muscular System', 'muscles', 'Over 600 muscles that pull on bones to create movement.', 'Striated skeletal, cardiac, and smooth muscle driven by sarcomere sliding-filament mechanics.', 'muscles_full', 2),
  ('circulatory', 'Circulatory System', 'circulatory', 'Heart and blood vessels carrying oxygen and nutrients.', 'Double-circuit pulmonary and systemic vascular pump driven by the 4-chambered heart.', 'circulatory_full', 3),
  ('nervous', 'Nervous System', 'nervous', 'Brain, spinal cord, and fast electrical nerves.', 'CNS and PNS networks propagating action potentials and synaptic neurotransmission.', 'nervous_full', 4),
  ('brain-lab', 'Brain Exploration System', 'nervous', 'Cerebral lobes, memory centers, and brainstem.', 'Cortical lobes, limbic system (hippocampus/amygdala), cerebellum, and brainstem nuclei.', 'brain_detailed', 5),
  ('respiratory', 'Respiratory System', 'respiratory', 'Lungs, airways, and diaphragm for breathing.', 'Conducting airways and alveolar-capillary respiratory membrane driving gas diffusion.', 'respiratory_full', 6),
  ('digestive', 'Digestive System', 'digestive', 'Mouth to intestines breaking down food into energy.', 'Alimentary canal motility, enzymatic hydrolysis, villous absorption, and hepatobiliary roles.', 'digestive_full', 7),
  ('urinary', 'Urinary System', 'urinary', 'Kidneys and bladder filtering blood and balancing water.', 'Renal nephron filtration, tubular reabsorption/secretion, and osmolarity regulation.', 'urinary_full', 8),
  ('endocrine', 'Endocrine System', 'endocrine', 'Glands releasing hormone messengers into blood.', 'Ductless glands governed by hypothalamic-pituitary negative feedback loops.', 'endocrine_full', 9),
  ('reproductive', 'Reproductive System', 'reproductive', 'Specialized organs supporting human continuity.', 'Gametogenesis and HPG-axis gonadal endocrinology in male and female anatomy.', 'reproductive_full', 10),
  ('integumentary', 'Integumentary System', 'skin', 'Skin, hair, nails, and sweat glands shielding the body.', 'Epidermis, vascularized dermis, appendages, and adipose hypodermis barrier.', 'skin_cross_section', 11),
  ('lymphatic', 'Lymphatic & Immune System', 'lymphatic', 'Lymph nodes, spleen, thymus, and white blood cells.', 'Interstitial fluid return and innate/adaptive cellular and humoral immunity.', 'lymphatic_full', 12)
ON CONFLICT (id) DO NOTHING;
