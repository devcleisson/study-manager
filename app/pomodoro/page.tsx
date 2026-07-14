"use client";

import { useStudy } from "@/context/study-context";
import { minutesByDate } from "@/lib/stats";
import { formatMinutes, todayKey } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { PomodoroTimer } from "@/components/pomodoro/pomodoro-timer";

export default function PomodoroPage() {
  const { sessions, hydrated } = useStudy();
  if (!hydrated) return null;

  const todayMinutes = minutesByDate(sessions).get(todayKey()) ?? 0;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Pomodoro"
        description={`Técnica 25/5: 25 minutos de foco, 5 de pausa. Hoje você já estudou ${formatMinutes(todayMinutes)}.`}
      />
      <PomodoroTimer />
    </div>
  );
}
