import React, { createContext, useContext, useEffect, useState } from 'react';
import { buildInitialSampleHistory, DEMO_USERS } from '../data/sampleData';
import { DEFAULT_FINE_SETTINGS } from '../logic/fineCalculator';
import type {
  AuthSession,
  CheckerPrefillPreset,
  FinePolicySettings,
  PageView,
  PolicyCheckRecord,
  UserAccount,
} from '../types/library';

const STORAGE_KEYS = {
  HISTORY: 'lfpc_history_v1',
  SETTINGS: 'lfpc_settings_v1',
  USERS: 'lfpc_users_v1',
  SESSION: 'lfpc_session_v1',
};

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AppContextValue {
  currentPage: PageView;
  navigate: (page: PageView) => void;
  history: PolicyCheckRecord[];
  addHistoryRecord: (record: PolicyCheckRecord) => void;
  deleteHistoryRecord: (id: string) => void;
  clearHistory: () => void;
  restoreSampleHistory: () => void;
  settings: FinePolicySettings;
  updateSettings: (next: FinePolicySettings) => void;
  resetSettings: () => void;
  session: AuthSession | null;
  loginUser: (
    identifier: string,
    password: string
  ) => { ok: boolean; message: string };
  registerUser: (input: {
    fullName: string;
    studentId: string;
    email: string;
    password: string;
  }) => { ok: boolean; message: string };
  logoutUser: () => void;
  checkerPrefill: CheckerPrefillPreset | null;
  openCheckerWithPreset: (preset: CheckerPrefillPreset) => void;
  clearCheckerPrefill: () => void;
  toasts: ToastMessage[];
  notify: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentPage, setCurrentPage] = useState<PageView>('home');

  const [history, setHistory] = useState<PolicyCheckRecord[]>(() =>
    safeReadJson<PolicyCheckRecord[]>(
      STORAGE_KEYS.HISTORY,
      buildInitialSampleHistory()
    )
  );

  const [settings, setSettings] = useState<FinePolicySettings>(() =>
    safeReadJson<FinePolicySettings>(
      STORAGE_KEYS.SETTINGS,
      DEFAULT_FINE_SETTINGS
    )
  );

  const [users, setUsers] = useState<UserAccount[]>(() =>
    safeReadJson<UserAccount[]>(STORAGE_KEYS.USERS, DEMO_USERS)
  );

  const [session, setSession] = useState<AuthSession | null>(() =>
    safeReadJson<AuthSession | null>(STORAGE_KEYS.SESSION, null)
  );

  const [checkerPrefill, setCheckerPrefill] =
    useState<CheckerPrefillPreset | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch {
      // Ignore storage quota errors
    }
  }, [users]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_KEYS.SESSION);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [session]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const notify = (type: ToastMessage['type'], text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4200);
  };

  const navigate = (page: PageView) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addHistoryRecord = (record: PolicyCheckRecord) => {
    setHistory((prev) => [record, ...prev]);
    notify('success', `Saved check ${record.id} for ${record.studentName}.`);
  };

  const deleteHistoryRecord = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    notify('info', `Removed record ${id} from history.`);
  };

  const clearHistory = () => {
    setHistory([]);
    notify('info', 'All policy check history cleared.');
  };

  const restoreSampleHistory = () => {
    setHistory(buildInitialSampleHistory());
    notify('success', 'Restored 6 sample library policy checks.');
  };

  const updateSettings = (next: FinePolicySettings) => {
    setSettings(next);
    notify('success', 'Fine policy rates updated and saved.');
  };

  const resetSettings = () => {
    setSettings(DEFAULT_FINE_SETTINGS);
    notify('info', 'Fine rates restored to standard defaults.');
  };

  const loginUser = (identifier: string, password: string) => {
    const trimmed = identifier.trim().toLowerCase();
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === trimmed ||
        u.studentId.toLowerCase() === trimmed
    );
    if (!found) {
      return {
        ok: false,
        message: 'No registered account matches that Email or Student ID.',
      };
    }
    if (found.password !== password) {
      return {
        ok: false,
        message: 'Incorrect password. Please try again.',
      };
    }
    const nextSession: AuthSession = {
      id: found.id,
      fullName: found.fullName,
      studentId: found.studentId,
      email: found.email,
    };
    setSession(nextSession);
    notify('success', `Welcome back, ${found.fullName}.`);
    return { ok: true, message: 'Login successful.' };
  };

  const registerUser = (input: {
    fullName: string;
    studentId: string;
    email: string;
    password: string;
  }) => {
    const emailLower = input.email.trim().toLowerCase();
    const sidLower = input.studentId.trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === emailLower)) {
      return {
        ok: false,
        message: 'An account with this email address already exists.',
      };
    }
    if (users.some((u) => u.studentId.toLowerCase() === sidLower)) {
      return {
        ok: false,
        message: 'This Student ID is already registered.',
      };
    }

    const newAccount: UserAccount = {
      id: `usr-${Date.now()}`,
      fullName: input.fullName.trim(),
      studentId: input.studentId.trim().toUpperCase(),
      email: input.email.trim(),
      password: input.password,
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newAccount]);
    const nextSession: AuthSession = {
      id: newAccount.id,
      fullName: newAccount.fullName,
      studentId: newAccount.studentId,
      email: newAccount.email,
    };
    setSession(nextSession);
    notify('success', `Account created for ${newAccount.fullName}.`);
    return { ok: true, message: 'Registration successful.' };
  };

  const logoutUser = () => {
    setSession(null);
    notify('info', 'You have been signed out.');
  };

  const openCheckerWithPreset = (preset: CheckerPrefillPreset) => {
    setCheckerPrefill(preset);
    navigate('checker');
  };

  const clearCheckerPrefill = () => {
    setCheckerPrefill(null);
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        navigate,
        history,
        addHistoryRecord,
        deleteHistoryRecord,
        clearHistory,
        restoreSampleHistory,
        settings,
        updateSettings,
        resetSettings,
        session,
        loginUser,
        registerUser,
        logoutUser,
        checkerPrefill,
        openCheckerWithPreset,
        clearCheckerPrefill,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
