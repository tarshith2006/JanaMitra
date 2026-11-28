import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import type { AuthUser } from '../shared/schemas.ts';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Layout } from './components/Layout.tsx';
import {
  CustomCursor,
  PageTransition,
  SkeletonCard,
} from './components/motion/MotionPrimitives.tsx';
import { apiRequest } from './lib/api.ts';
import { useAppStore } from './store/useAppStore.ts';

const HomePage = lazy(() => import('./pages/HomePage.tsx').then((m) => ({ default: m.HomePage })));
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage.tsx').then((m) => ({ default: m.ServicesPage }))
);
const SchemeFinderPage = lazy(() =>
  import('./pages/SchemeFinderPage.tsx').then((m) => ({ default: m.SchemeFinderPage }))
);
const LiteracyAcademyPage = lazy(() =>
  import('./pages/LiteracyAcademyPage.tsx').then((m) => ({ default: m.LiteracyAcademyPage }))
);
const StaySafePage = lazy(() =>
  import('./pages/StaySafePage.tsx').then((m) => ({ default: m.StaySafePage }))
);
const FarmerHubPage = lazy(() =>
  import('./pages/FarmerHubPage.tsx').then((m) => ({ default: m.FarmerHubPage }))
);
const AwarenessEventsPage = lazy(() =>
  import('./pages/AwarenessEventsPage.tsx').then((m) => ({ default: m.AwarenessEventsPage }))
);
const SurveyPage = lazy(() =>
  import('./pages/SurveyPage.tsx').then((m) => ({ default: m.SurveyPage }))
);
const InsightsDashboardPage = lazy(() =>
  import('./pages/InsightsDashboardPage.tsx').then((m) => ({ default: m.InsightsDashboardPage }))
);
const HelpDeskPage = lazy(() =>
  import('./pages/HelpDeskPage.tsx').then((m) => ({ default: m.HelpDeskPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage.tsx').then((m) => ({ default: m.AboutPage }))
);
const AuthPage = lazy(() => import('./pages/AuthPage.tsx').then((m) => ({ default: m.AuthPage })));

const RouteFallback: React.FC = () => (
  <div className="mx-auto max-w-5xl space-y-4 py-8">
    <SkeletonCard className="h-12 w-2/3" />
    <div className="grid gap-4 md:grid-cols-3">
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  </div>
);

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  const wrap = (scope: string, node: React.ReactNode) => (
    <ErrorBoundary scope={scope}>
      <Suspense fallback={<RouteFallback />}>
        <PageTransition>{node}</PageTransition>
      </Suspense>
    </ErrorBoundary>
  );

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={wrap('home', <HomePage />)} />
        <Route path="/services" element={wrap('services', <ServicesPage />)} />
        <Route path="/schemes" element={wrap('schemes', <SchemeFinderPage />)} />
        <Route path="/literacy" element={wrap('literacy', <LiteracyAcademyPage />)} />
        <Route path="/stay-safe" element={wrap('stay-safe', <StaySafePage />)} />
        <Route path="/farmer-hub" element={wrap('farmer-hub', <FarmerHubPage />)} />
        <Route path="/events" element={wrap('events', <AwarenessEventsPage />)} />
        <Route path="/survey" element={wrap('survey', <SurveyPage />)} />
        <Route path="/insights" element={wrap('insights', <InsightsDashboardPage />)} />
        <Route path="/help-desk" element={wrap('help-desk', <HelpDeskPage />)} />
        <Route path="/about" element={wrap('about', <AboutPage />)} />
        <Route path="/auth" element={wrap('auth', <AuthPage />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

export default function App() {
  const { setUser, setAuthChecked, hydrateLessonProgress } = useAppStore();

  useEffect(() => {
    apiRequest<{ user: AuthUser | null }>('/api/auth/me')
      .then((res) => {
        setUser(res.user);
        if (res.user) {
          return apiRequest<{
            progress: Array<{ lesson_id: string; completed: number; quiz_score: number }>;
          }>('/api/literacy/progress').then((prog) => {
            const map: Record<string, { completed: boolean; quizScore: number }> = {};
            for (const row of prog.progress) {
              map[row.lesson_id] = {
                completed: Boolean(row.completed),
                quizScore: row.quiz_score,
              };
            }
            hydrateLessonProgress(map);
          });
        }
        return undefined;
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => setAuthChecked(true));
  }, [setUser, setAuthChecked, hydrateLessonProgress]);

  return (
    <ErrorBoundary scope="root">
      <BrowserRouter>
        <CustomCursor />
        <Layout>
          <AnimatedRoutes />
        </Layout>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
