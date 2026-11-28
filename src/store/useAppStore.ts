import { create } from 'zustand';
import type { AuthUser, SurveyInput } from '../../shared/schemas.ts';

export interface LessonProgressRecord {
  completed: boolean;
  quizScore: number;
}

interface AppState {
  user: AuthUser | null;
  authChecked: boolean;
  theme: 'light' | 'dark';
  offlineSurveys: SurveyInput[];
  lessonProgress: Record<string, LessonProgressRecord>;
  chatbotOpen: boolean;
  setUser: (user: AuthUser | null) => void;
  setAuthChecked: (checked: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  queueOfflineSurvey: (survey: SurveyInput) => void;
  clearOfflineSurveys: () => void;
  recordLessonProgress: (lessonId: string, completed: boolean, quizScore: number) => void;
  hydrateLessonProgress: (records: Record<string, LessonProgressRecord>) => void;
  setChatbotOpen: (open: boolean) => void;
}

function loadInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('gramseva_theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return 'light';
}

function loadJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function applyThemeClass(theme: 'light' | 'dark'): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    window.localStorage.setItem('gramseva_theme', theme);
  } catch {
    // ignore storage errors
  }
}

const initialTheme = loadInitialTheme();
applyThemeClass(initialTheme);

export const useAppStore = create<AppState>((set) => ({
  user: null,
  authChecked: false,
  theme: initialTheme,
  offlineSurveys: loadJsonStorage<SurveyInput[]>('gramseva_offline_surveys', []),
  lessonProgress: loadJsonStorage<Record<string, LessonProgressRecord>>('gramseva_lesson_progress', {}),
  chatbotOpen: false,

  setUser: (user) => set({ user }),
  setAuthChecked: (authChecked) => set({ authChecked }),

  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      applyThemeClass(next);
      return { theme: next };
    }),

  setTheme: (theme) => {
    applyThemeClass(theme);
    set({ theme });
  },

  queueOfflineSurvey: (survey) =>
    set((state) => {
      const next = [...state.offlineSurveys, survey];
      try {
        window.localStorage.setItem('gramseva_offline_surveys', JSON.stringify(next));
      } catch {
        // ignore
      }
      return { offlineSurveys: next };
    }),

  clearOfflineSurveys: () => {
    try {
      window.localStorage.removeItem('gramseva_offline_surveys');
    } catch {
      // ignore
    }
    set({ offlineSurveys: [] });
  },

  recordLessonProgress: (lessonId, completed, quizScore) =>
    set((state) => {
      const prev = state.lessonProgress[lessonId];
      const nextRecord: LessonProgressRecord = {
        completed: completed || Boolean(prev?.completed),
        quizScore: Math.max(quizScore, prev?.quizScore ?? 0),
      };
      const next = { ...state.lessonProgress, [lessonId]: nextRecord };
      try {
        window.localStorage.setItem('gramseva_lesson_progress', JSON.stringify(next));
      } catch {
        // ignore
      }
      return { lessonProgress: next };
    }),

  hydrateLessonProgress: (records) =>
    set((state) => {
      const merged = { ...state.lessonProgress };
      for (const [k, v] of Object.entries(records)) {
        const prev = merged[k];
        merged[k] = {
          completed: v.completed || Boolean(prev?.completed),
          quizScore: Math.max(v.quizScore, prev?.quizScore ?? 0),
        };
      }
      try {
        window.localStorage.setItem('gramseva_lesson_progress', JSON.stringify(merged));
      } catch {
        // ignore
      }
      return { lessonProgress: merged };
    }),

  setChatbotOpen: (chatbotOpen) => set({ chatbotOpen }),
}));
