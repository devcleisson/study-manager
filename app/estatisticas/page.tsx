"use client";

import { useMemo } from "react";
import { BarChart3, CheckCircle2, Clock, Percent, Target } from "lucide-react";
import { useStudy } from "@/context/study-context";
import {
  completedTasks,
  completionRate,
  goalProgress,
  lastNDays,
  minutesBySubject,
  minutesThisWeek,
  totalMinutes,
} from "@/lib/stats";
import { formatMinutes } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function StatisticsPage() {
  const { subjects, tasks, sessions, weeklyGoalHours, hydrated } = useStudy();

  const total = totalMinutes(sessions);
  const weekMinutes = minutesThisWeek(sessions);
  const completed = completedTasks(tasks).length;
  const rate = completionRate(tasks);
  const progress = goalProgress(sessions, weeklyGoalHours);
  const bySubject = useMemo(() => minutesBySubject(sessions), [sessions]);
  const days = useMemo(() => lastNDays(sessions, 14), [sessions]);
  const maxDay = Math.max(30, ...days.map((d) => d.minutes));

  const subjectRows = useMemo(() => {
    const rows = subjects
      .map((s) => ({ id: s.id, name: s.name, color: s.color, minutes: bySubject.get(s.id) ?? 0 }))
      .filter((r) => r.minutes > 0)
      .sort((a, b) => b.minutes - a.minutes);
    const general = bySubject.get("none") ?? 0;
    if (general > 0) {
      rows.push({ id: "none", name: "Estudo geral", color: "#94A3B8", minutes: general });
    }
    return rows;
  }, [subjects, bySubject]);

  const maxSubject = Math.max(1, ...subjectRows.map((r) => r.minutes));

  if (!hydrated) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Estatísticas"
        description="Acompanhe sua evolução: horas estudadas, tarefas concluídas e metas."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Horas estudadas (total)"
          value={formatMinutes(total)}
          hint={`${formatMinutes(weekMinutes)} nesta semana`}
          icon={Clock}
        />
        <StatCard
          title="Tarefas concluídas"
          value={String(completed)}
          hint={`de ${tasks.length} criadas`}
          icon={CheckCircle2}
        />
        <StatCard title="Taxa de conclusão" value={`${rate}%`} icon={Percent} />
        <StatCard
          title="Meta semanal"
          value={`${progress}%`}
          hint={`Meta: ${weeklyGoalHours}h/semana`}
          icon={Target}
          iconClassName="bg-accent/15 text-accent"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Últimos 14 dias */}
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle>Últimos 14 dias</CardTitle>
            <CardDescription>Minutos estudados por dia.</CardDescription>
          </CardHeader>
          <CardContent>
            {total === 0 ? (
              <EmptyChart />
            ) : (
              <div className="flex h-40 items-end gap-1.5">
                {days.map(({ date, minutes }) => (
                  <div
                    key={date}
                    className="group relative flex-1 rounded-t-md bg-primary/80 transition-colors hover:bg-primary"
                    style={{
                      height: minutes > 0 ? `${Math.max(6, (minutes / maxDay) * 100)}%` : "3px",
                      opacity: minutes > 0 ? 1 : 0.2,
                    }}
                    title={`${date.split("-").reverse().slice(0, 2).join("/")}: ${formatMinutes(minutes)}`}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Horas por matéria */}
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle>Horas por matéria</CardTitle>
            <CardDescription>Distribuição do seu tempo de estudo.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {subjectRows.length === 0 ? (
              <EmptyChart />
            ) : (
              subjectRows.map((row) => (
                <div key={row.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: row.color }}
                      />
                      {row.name}
                    </span>
                    <span className="text-muted-foreground">{formatMinutes(row.minutes)}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(row.minutes / maxSubject) * 100}%`,
                        backgroundColor: row.color,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Progresso da meta */}
      <Card className="mt-6 animate-fade-in-up">
        <CardHeader>
          <CardTitle>Progresso da meta desta semana</CardTitle>
          <CardDescription>
            {formatMinutes(weekMinutes)} estudados de uma meta de {weeklyGoalHours}h.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="h-3" />
        </CardContent>
      </Card>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-40 flex-col items-center justify-center rounded-lg border border-dashed text-center">
      <BarChart3 className="h-8 w-8 text-muted-foreground/50" />
      <p className="mt-2 text-sm text-muted-foreground">
        Conclua ciclos de Pomodoro para ver seus dados aqui.
      </p>
    </div>
  );
}
