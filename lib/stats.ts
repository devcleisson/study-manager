import type { StudySession, Task } from "./types";
import { isSameWeek, startOfWeek, toDateKey } from "./utils";

export function totalMinutes(sessions: StudySession[]): number {
  return sessions.reduce((sum, s) => sum + s.minutes, 0);
}

export function minutesThisWeek(sessions: StudySession[]): number {
  return totalMinutes(sessions.filter((s) => isSameWeek(s.date)));
}

export function minutesByDate(sessions: StudySession[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of sessions) {
    map.set(s.date, (map.get(s.date) ?? 0) + s.minutes);
  }
  return map;
}

export function minutesBySubject(sessions: StudySession[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of sessions) {
    const key = s.subjectId ?? "none";
    map.set(key, (map.get(key) ?? 0) + s.minutes);
  }
  return map;
}

export function completedTasks(tasks: Task[]): Task[] {
  return tasks.filter((t) => t.completed);
}

export function pendingTasks(tasks: Task[]): Task[] {
  return tasks.filter((t) => !t.completed);
}

export function completionRate(tasks: Task[]): number {
  if (tasks.length === 0) return 0;
  return Math.round((completedTasks(tasks).length / tasks.length) * 100);
}

export function goalProgress(sessions: StudySession[], weeklyGoalHours: number): number {
  if (weeklyGoalHours <= 0) return 0;
  const studied = minutesThisWeek(sessions) / 60;
  return Math.min(100, Math.round((studied / weeklyGoalHours) * 100));
}

/** Minutos estudados em cada um dos últimos `n` dias (mais antigo primeiro). */
export function lastNDays(sessions: StudySession[], n: number): { date: string; minutes: number }[] {
  const byDate = minutesByDate(sessions);
  const result: { date: string; minutes: number }[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    result.push({ date: key, minutes: byDate.get(key) ?? 0 });
  }
  return result;
}

/** Minutos das últimas `n` semanas (mais antiga primeiro). */
export function lastNWeeks(sessions: StudySession[], n: number): { label: string; minutes: number }[] {
  const result: { label: string; minutes: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const ref = new Date();
    ref.setDate(ref.getDate() - i * 7);
    const start = startOfWeek(ref);
    const minutes = totalMinutes(sessions.filter((s) => isSameWeek(s.date, ref)));
    const label = start.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
    result.push({ label, minutes });
  }
  return result;
}
