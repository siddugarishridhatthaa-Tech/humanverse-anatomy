export type LearningMode = 'school' | 'college';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';
export type QualityPreset = 'high' | 'balanced' | 'performance';

export type LayerId =
  | 'skin'
  | 'skeleton'
  | 'muscles'
  | 'nervous'
  | 'circulatory'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'endocrine'
  | 'reproductive'
  | 'lymphatic';

export type SystemId =
  | 'skeletal'
  | 'muscular'
  | 'circulatory'
  | 'nervous'
  | 'brain-lab'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'endocrine'
  | 'reproductive'
  | 'integumentary'
  | 'lymphatic';

export type LabId =
  | 'brain'
  | 'heart'
  | 'blood-vessel'
  | 'nerve'
  | 'cell'
  | 'dna'
  | 'microscopic';

export interface ScientificContent {
  school: string;
  college: string;
}

export interface AnatomyStructure {
  id: string;
  name: string;
  latinName?: string;
  pronunciation: string;
  systemId: SystemId;
  layerId: LayerId;
  meshNames: string[];
  modelId: string;
  location: string;
  cameraTarget: [number, number, number];
  cameraPosition: [number, number, number];
  hotspot: [number, number, number];
  functions: ScientificContent;
  internalStructure: ScientificContent;
  normalVariation: string;
  relatedSystems: SystemId[];
  interestingFacts: string[];
  keyTerms: { term: string; definition: string }[];
  referenceSources: string[];
  relatedLessonIds: string[];
}

export interface BodySystemModule {
  id: SystemId;
  name: string;
  subtitle: string;
  layerId: LayerId;
  accentColor: string;
  badgeText: string;
  modelId: string;
  overview: ScientificContent;
  howItWorks: ScientificContent;
  clinicalNote: string;
  keyStructures: string[];
  physiologySimulationName: string;
  physiologyDescription: string;
  illustrationType: SystemId;
  interactiveActivityTitle: string;
  interactiveSteps: { step: string; detail: string }[];
  references: string[];
}

export interface LabModule {
  id: LabId;
  name: string;
  subtitle: string;
  accentColor: string;
  modelId: string;
  description: ScientificContent;
  controlsHint: string;
  interactiveFeatures: string[];
  focusStructures: {
    id: string;
    name: string;
    meshName?: string;
    summary: ScientificContent;
  }[];
  reference: string;
}

export interface QuizQuestion {
  id: string;
  systemId: SystemId | 'general';
  difficulty: DifficultyLevel;
  mode: LearningMode | 'both';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  xpReward: number;
}

export interface LessonModule {
  id: string;
  title: string;
  systemId: SystemId;
  durationMinutes: number;
  xpReward: number;
  unlockLevel: number;
  summary: ScientificContent;
  keyTakeaways: string[];
  vocabulary: { term: string; meaning: string }[];
  studyNotes: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  metric: 'organs_explored' | 'bones_discovered' | 'blood_trace' | 'brain_lobes' | 'nerves_identified' | 'digestive_complete' | 'quizzes_passed';
  xpReward: number;
  badgeId: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  xpBonus: number;
}

export interface AssetManifestEntry {
  id: string;
  title: string;
  category: string;
  path: string;
  format: 'glb' | 'gltf';
  assetStatus: 'sample-sculpted' | 'production-glb' | 'missing';
  license: string;
  sourceRecommendation: string;
  meshParts: string[];
  defaultScale: number;
  defaultPosition: [number, number, number];
  notes: string;
}

export interface AssetManifest {
  version: string;
  generatedAt: string;
  replacementGuide: string;
  assets: Record<string, AssetManifestEntry>;
}

export interface UserProfile {
  id: string;
  email?: string;
  displayName: string;
  role: 'school_student' | 'college_student' | 'educator' | 'guest';
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  exploredStructureIds: string[];
  completedLessonIds: string[];
  passedQuizIds: string[];
  earnedBadgeIds: string[];
  bookmarkedIds: string[];
  searchHistory: string[];
  missionProgress: Record<string, number>;
}
