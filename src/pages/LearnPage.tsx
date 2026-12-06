import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  Lock,
  Printer,
  Volume2,
} from 'lucide-react';
import { GlowButton, HoloCard } from '../components/ui/Primitives';
import { useLearning } from '../context/LearningContext';
import { LESSONS } from '../data/lessonsData';
import { QUIZ_QUESTIONS } from '../data/gamesAndQuizzesData';
import { speakText } from '../services/speechService';

export const LearnPage: React.FC = () => {
  const { mode, profile, currentLevel, completeLesson } = useLearning();
  const [activeLessonId, setActiveLessonId] = useState(LESSONS[0].id);
  const [showPrintableQuiz, setShowPrintableQuiz] = useState(false);

  const activeLesson = LESSONS.find((l) => l.id === activeLessonId) || LESSONS[0];
  const isCompleted = profile.completedLessonIds.includes(activeLesson.id);
  const isLocked = currentLevel.level < activeLesson.unlockLevel;

  const downloadNote = () => {
    const blob = new Blob([activeLesson.studyNotes], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeLesson.id}-study-notes.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
            Guided Curriculum • {mode.toUpperCase()} MODE
          </div>
          <h1 className="font-display text-3xl font-bold text-white">Learning Paths & Study Engine</h1>
          <p className="text-sm text-slate-300">
            Unlock sequential lessons, download study notes, print quizzes, and earn your HUMANVERSE certificate.
          </p>
        </div>

        <div className="flex gap-2">
          <GlowButton variant="secondary" size="sm" onClick={() => setShowPrintableQuiz((v) => !v)}>
            <Printer className="h-3.5 w-3.5" /> {showPrintableQuiz ? 'Back to Lessons' : 'Printable Quiz Sheet'}
          </GlowButton>
        </div>
      </div>

      {showPrintableQuiz ? (
        <HoloCard className="p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                HUMANVERSE Printable Anatomy Assessment ({mode.toUpperCase()})
              </h2>
              <p className="text-xs text-slate-400">Student: {profile.displayName} • Date: {new Date().toLocaleDateString()}</p>
            </div>
            <GlowButton className="no-print" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" /> Print / Save PDF
            </GlowButton>
          </div>

          <div className="space-y-4">
            {QUIZ_QUESTIONS.slice(0, 10).map((q, idx) => (
              <div key={q.id} className="rounded-xl border border-slate-800 p-4 space-y-2">
                <div className="text-sm font-semibold text-white">
                  {idx + 1}. {q.question}
                </div>
                <div className="grid sm:grid-cols-2 gap-1.5 text-xs text-slate-300">
                  {q.options.map((opt, i) => (
                    <div key={opt}>
                      {String.fromCharCode(65 + i)}) {opt}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </HoloCard>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Lesson List */}
          <div className="lg:col-span-4 space-y-2.5">
            {LESSONS.map((lesson) => {
              const done = profile.completedLessonIds.includes(lesson.id);
              const locked = currentLevel.level < lesson.unlockLevel;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    activeLesson.id === lesson.id
                      ? 'bg-cyan-500/15 border-cyan-400/60 text-white'
                      : 'bg-lab-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                    <span className="text-cyan-300">{lesson.durationMinutes} MIN • +{lesson.xpReward} XP</span>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : locked ? (
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <Lock className="h-3 w-3" /> Lv.{lesson.unlockLevel}
                      </span>
                    ) : null}
                  </div>
                  <div className="text-sm font-semibold">{lesson.title}</div>
                </button>
              );
            })}
          </div>

          {/* Lesson Content */}
          <HoloCard className="lg:col-span-8 p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono uppercase text-cyan-300">
                  {activeLesson.systemId.toUpperCase()} • {mode.toUpperCase()} DEPTH
                </div>
                <h2 className="font-display text-2xl font-bold text-white">{activeLesson.title}</h2>
              </div>
              <div className="flex gap-2">
                <GlowButton
                  variant="ghost"
                  size="sm"
                  onClick={() => speakText(`${activeLesson.title}. ${activeLesson.summary[mode]}`)}
                >
                  <Volume2 className="h-3.5 w-3.5" /> Listen
                </GlowButton>
                <GlowButton variant="secondary" size="sm" onClick={downloadNote}>
                  <Download className="h-3.5 w-3.5" /> Download Notes
                </GlowButton>
              </div>
            </div>

            {isLocked ? (
              <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 p-5 text-sm text-amber-200 space-y-2">
                <div className="font-semibold flex items-center gap-2">
                  <Lock className="h-4 w-4" /> Unlock at Level {activeLesson.unlockLevel}
                </div>
                <p className="text-xs text-slate-300">
                  Explore organs in the 3D Body Explorer, pass quizzes, or play anatomy games to earn XP and unlock this advanced module!
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-200 leading-relaxed">{activeLesson.summary[mode]}</p>

                <div className="space-y-2">
                  <h3 className="font-display text-base font-bold text-white">Key Takeaways</h3>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-5">
                    {activeLesson.keyTakeaways.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-base font-bold text-white">Essential Vocabulary</h3>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {activeLesson.vocabulary.map((v) => (
                      <div key={v.term} className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 text-xs">
                        <div className="font-semibold text-cyan-300">{v.term}</div>
                        <div className="text-slate-300 mt-1">{v.meaning}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-400">
                    {isCompleted ? 'Lesson completed and logged to your transcript.' : `Complete to earn +${activeLesson.xpReward} XP`}
                  </div>
                  <GlowButton
                    disabled={isCompleted}
                    onClick={() => completeLesson(activeLesson.id, activeLesson.xpReward)}
                  >
                    <BookOpen className="h-4 w-4" />
                    {isCompleted ? 'Completed ✓' : `Mark Lesson Complete (+${activeLesson.xpReward} XP)`}
                  </GlowButton>
                </div>
              </>
            )}

            {/* Completion Certificate Preview */}
            {profile.completedLessonIds.length >= 3 && (
              <div className="mt-4 rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-500/10 via-lab-900 to-purple-500/10 p-5 text-center space-y-2">
                <Award className="h-8 w-8 text-amber-300 mx-auto" />
                <div className="text-xs font-mono uppercase tracking-widest text-amber-200">
                  Certificate of Anatomical Discovery
                </div>
                <div className="font-display text-xl font-bold text-white">{profile.displayName}</div>
                <p className="text-xs text-slate-300">
                  Completed {profile.completedLessonIds.length} HUMANVERSE modules • Level {currentLevel.level} ({currentLevel.title})
                </p>
                <GlowButton variant="ghost" size="sm" onClick={() => window.print()}>
                  <Printer className="h-3.5 w-3.5" /> Print Certificate
                </GlowButton>
              </div>
            )}
          </HoloCard>
        </div>
      )}
    </div>
  );
};
