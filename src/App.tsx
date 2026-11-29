import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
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

const loadHome = () => import('./pages/HomePage.tsx').then((m) => ({ default: m.HomePage }));
const loadServices = () =>
  import('./pages/ServicesPage.tsx').then((m) => ({ default: m.ServicesPage }));
const loadSchemes = () =>
  import('./pages/SchemeFinderPage.tsx').then((m) => ({ default: m.SchemeFinderPage }));
const loadLiteracy = () =>
  import('./pages/LiteracyAcademyPage.tsx').then((m) => ({ default: m.LiteracyAcademyPage }));
const loadStaySafe = () =>
  import('./pages/StaySafePage.tsx').then((m) => ({ default: m.StaySafePage }));
const loadFarmerHub = () =>
  import('./pages/FarmerHubPage.tsx').then((m) => ({ default: m.FarmerHubPage }));
const loadEvents = () =>
  import('./pages/AwarenessEventsPage.tsx').then((m) => ({ default: m.AwarenessEventsPage }));
const loadSurvey = () => import('./pages/SurveyPage.tsx').then((m) => ({ default: m.SurveyPage }));
const loadInsights = () =>
  import('./pages/InsightsDashboardPage.tsx').then((m) => ({ default: m.InsightsDashboardPage }));
const loadHelpDesk = () =>
  import('./pages/HelpDeskPage.tsx').then((m) => ({ default: m.HelpDeskPage }));
const loadAbout = () => import('./pages/AboutPage.tsx').then((m) => ({ default: m.AboutPage }));
const loadAuth = () => import('./pages/AuthPage.tsx').then((m) => ({ default: m.AuthPage }));

const ROUTE_LOADERS: Record<string, () => Promise<unknown>> = {
  '/': loadHome,
  '/services': loadServices,
  '/schemes': loadSchemes,
  '/literacy': loadLiteracy,
  '/stay-safe': loadStaySafe,
  '/farmer-hub': loadFarmerHub,
  '/events': loadEvents,
  '/survey': loadSurvey,
  '/insights': loadInsights,
  '/help-desk': loadHelpDesk,
  '/about': loadAbout,
  '/auth': loadAuth,
};

const prefetchedRoutes = new Set<string>();

export function prefetchRoute(path: string): void {
  const basePath = path.split('?')[0];
  if (prefetchedRoutes.has(basePath)) return;
  const loader = ROUTE_LOADERS[basePath];
  if (loader) {
    prefetchedRoutes.add(basePath);
    void loader().catch(() => {
      prefetchedRoutes.delete(basePath);
    });
  }
}

const HomePage = lazy(loadHome);
const ServicesPage = lazy(loadServices);
const SchemeFinderPage = lazy(loadSchemes);
const LiteracyAcademyPage = lazy(loadLiteracy);
const StaySafePage = lazy(loadStaySafe);
const FarmerHubPage = lazy(loadFarmerHub);
const AwarenessEventsPage = lazy(loadEvents);
const SurveyPage = lazy(loadSurvey);
const InsightsDashboardPage = lazy(loadInsights);
const HelpDeskPage = lazy(loadHelpDesk);
const AboutPage = lazy(loadAbout);
const AuthPage = lazy(loadAuth);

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
        <PageTransition key={scope}>{node}</PageTransition>
      </Suspense>
    </ErrorBoundary>
  );

  return (
    <Routes location={location}>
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
