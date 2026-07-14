"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_STATE, loadState, saveState } from "@/lib/storage";
import type { StudySession, StudyState, Subject, Task } from "@/lib/types";
import { generateId } from "@/lib/utils";

interface StudyContextValue extends StudyState {
  hydrated: boolean;
  addSubject: (data: Omit<Subject, "id" | "createdAt">) => void;
  updateSubject: (id: string, data: Partial<Omit<Subject, "id" | "createdAt">>) => void;
  deleteSubject: (id: string) => void;
  addTask: (data: Omit<Task, "id" | "createdAt" | "completed" | "completedAt">) => void;
  updateTask: (id: string, data: Partial<Omit<Task, "id" | "createdAt">>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addSession: (data: Omit<StudySession, "id">) => void;
  setWeeklyGoal: (hours: number) => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

export function StudyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StudyState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  // Carrega os dados do Local Storage após a montagem (evita mismatch de SSR).
  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  // Persiste qualquer alteração.
  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  const addSubject = useCallback((data: Omit<Subject, "id" | "createdAt">) => {
    setState((prev) => ({
      ...prev,
      subjects: [
        ...prev.subjects,
        { ...data, id: generateId(), createdAt: new Date().toISOString() },
      ],
    }));
  }, []);

  const updateSubject = useCallback(
    (id: string, data: Partial<Omit<Subject, "id" | "createdAt">>) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...data } : s)),
      }));
    },
    []
  );

  const deleteSubject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
      tasks: prev.tasks.filter((t) => t.subjectId !== id),
      sessions: prev.sessions.map((s) =>
        s.subjectId === id ? { ...s, subjectId: undefined } : s
      ),
    }));
  }, []);

  const addTask = useCallback(
    (data: Omit<Task, "id" | "createdAt" | "completed" | "completedAt">) => {
      setState((prev) => ({
        ...prev,
        tasks: [
          ...prev.tasks,
          {
            ...data,
            id: generateId(),
            completed: false,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    },
    []
  );

  const updateTask = useCallback(
    (id: string, data: Partial<Omit<Task, "id" | "createdAt">>) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...data } : t)),
      }));
    },
    []
  );

  const toggleTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : undefined,
            }
          : t
      ),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const addSession = useCallback((data: Omit<StudySession, "id">) => {
    setState((prev) => ({
      ...prev,
      sessions: [...prev.sessions, { ...data, id: generateId() }],
    }));
  }, []);

  const setWeeklyGoal = useCallback((hours: number) => {
    setState((prev) => ({ ...prev, weeklyGoalHours: Math.max(0, hours) }));
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      hydrated,
      addSubject,
      updateSubject,
      deleteSubject,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      addSession,
      setWeeklyGoal,
    }),
    [
      state,
      hydrated,
      addSubject,
      updateSubject,
      deleteSubject,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      addSession,
      setWeeklyGoal,
    ]
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy(): StudyContextValue {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error("useStudy deve ser usado dentro de <StudyProvider>");
  return ctx;
}
