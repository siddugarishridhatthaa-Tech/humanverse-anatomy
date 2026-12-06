import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LearningProvider, useLearning } from './context/LearningContext';
import { TopLabBar } from './components/layout/TopLabBar';
import { CommandSearchModal } from './components/layout/CommandSearchModal';
import { AITutorDrawer } from './components/layout/AITutorDrawer';
import { AssetStatusModal } from './components/layout/AssetStatusModal';
import { IntroScreen } from './components/intro/IntroScreen';
import { ErrorBoundary, LoadingPulse } from './components/ui/Primitives';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const ExplorerPage = lazy(() => import('./pages/ExplorerPage').then((m) => ({ default: m.ExplorerPage })));
const SystemsHubPage = lazy(() => import('./pages/SystemsHubPage').then((m) => ({ default: m.SystemsHubPage })));
const SystemDetailPage = lazy(() => import('./pages/SystemDetailPage').then((m) => ({ default: m.SystemDetailPage })));
const LabsHubPage = lazy(() => import('./pages/LabsHubPage').then((m) => ({ default: m.LabsHubPage })));
const LabDetailPage = lazy(() => import('./pages/LabDetailPage').then((m) => ({ default: m.LabDetailPage })));
const GamesPage = lazy(() => import('./pages/GamesPage').then((m) => ({ default: m.GamesPage })));
const LearnPage = lazy(() => import('./pages/LearnPage').then((m) => ({ default: m.LearnPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));

const AppShell: React.FC = () => {
  const { showIntro, rememberSkipIntro, completeIntro } = useLearning();

  // Warm the HomePage bundle silently during the intro without starting WebGL rendering early
  useEffect(() => {
    if (showIntro) {
      import('./pages/HomePage').catch(() => undefined);
    }
  }, [showIntro]);

  return (
    <div className="min-h-screen lab-grid-bg flex flex-col">
      <IntroScreen
        isOpen={showIntro}
        defaultRemember={rememberSkipIntro}
        onComplete={completeIntro}
      />

      {!showIntro && (
        <>
          <TopLabBar />
          <CommandSearchModal />
          <AITutorDrawer />
          <AssetStatusModal />

          <main className="flex-1">
            <ErrorBoundary fallbackLabel="HUMANVERSE Page Recovery">
              <Suspense
                fallback={
                  <div className="py-24">
                    <LoadingPulse label="Loading HUMANVERSE Module..." />
                  </div>
                }
              >
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/explorer" element={<ExplorerPage />} />
                  <Route path="/systems" element={<SystemsHubPage />} />
                  <Route path="/systems/:systemId" element={<SystemDetailPage />} />
                  <Route path="/labs" element={<LabsHubPage />} />
                  <Route path="/labs/:labId" element={<LabDetailPage />} />
                  <Route path="/games" element={<GamesPage />} />
                  <Route path="/learn" element={<LearnPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>

          <footer className="no-print border-t border-cyan-500/15 bg-lab-950/80 py-5 px-4 text-center text-xs text-slate-400">
            <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="text-cyan-300">HUMANVERSE</strong> — Enter the Human Body. Discover the Science of Life.
              </span>
              <span>
                Educational resource grounded in OpenStax Anatomy & Physiology, NIH & MedlinePlus • Not a diagnostic tool.
              </span>
            </div>
          </footer>
        </>
      )}
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <LearningProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </LearningProvider>
    </BrowserRouter>
  );
}

export default App;
