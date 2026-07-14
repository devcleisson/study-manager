export interface Subject {
  id: string;
  name: string;
  color: string;
  description?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  subjectId: string;
  title: string;
  description?: string;
  dueDate?: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

/** Uma sessão de estudo registrada (ex.: um ciclo de Pomodoro concluído). */
export interface StudySession {
  id: string;
  subjectId?: string;
  /** Data no formato yyyy-MM-dd */
  date: string;
  minutes: number;
}

export interface StudyState {
  subjects: Subject[];
  tasks: Task[];
  sessions: StudySession[];
  /** Meta semanal de horas de estudo */
  weeklyGoalHours: number;
}

export const SUBJECT_COLORS = [
  "#0D9488",
  "#2563EB",
  "#7C3AED",
  "#DB2777",
  "#EA580C",
  "#CA8A04",
  "#16A34A",
  "#DC2626",
  "#0891B2",
  "#64748B",
] as const;
