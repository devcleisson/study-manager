import type { StudyState } from "./types";

const STORAGE_KEY = "study-manager:v1";

export const DEFAULT_STATE: StudyState = {
  subjects: [],
  tasks: [],
  sessions: [],
  weeklyGoalHours: 10,
};

export function loadState(): StudyState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    return {
      subjects: parsed.subjects ?? [],
      tasks: parsed.tasks ?? [],
      sessions: parsed.sessions ?? [],
      weeklyGoalHours: parsed.weeklyGoalHours ?? DEFAULT_STATE.weeklyGoalHours,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: StudyState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Armazenamento indisponível (modo privado, cota excedida etc.)
  }
}
