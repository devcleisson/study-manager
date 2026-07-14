"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Plus,
  Target,
  Timer,
} from "lucide-react";
import { useStudy } from "@/context/study-context";
import { goalProgress, lastNDays, minutesThisWeek, pendingTasks } from "@/lib/stats";
import { formatMinutes } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { TaskItem } from "@/components/tasks/task-item";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const WEEKDAY_LETTERS = ["D", "S", "T", "Q", "Q", "S", "S"];

export default function DashboardPage() {
  const { subjects, tasks, sessions, weeklyGoalHours, toggleTask, hydrated } = useStudy();
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);

  const weekMinutes = minutesThisWeek(sessions);
  const progress = goalProgress(sessions, weeklyGoalHours);
  const pending = pendingTasks(tasks);
  const completedCount = tasks.length - pending.length;
  const week = useMemo(() => lastNDays(sessions, 7), [sessions]);
  const maxDay = Math.max(60, ...week.map((d) => d.minutes));

  const nextTasks = useMemo(
    () =>
      [...pending]
        .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"))
        .slice(0, 5),
    [pending]
  );

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
  }, []);

  if (!hydrated) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={`${greeting}! 👋`}
        description="Aqui está o resumo dos seus estudos."
        actions={
          <Button onClick={() => setTaskDialogOpen(true)}>
            <Plus /> Nova tarefa
          </Button>
        }
      />

      {/* Cards de resumo */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Horas nesta semana"
          value={formatMinutes(weekMinutes)}
          hint={`Meta: ${weeklyGoalHours}h`}
          icon={Clock}
        />
        <StatCard
          title="Tarefas pendentes"
          value={String(pending.length)}
          hint={`${completedCount} concluídas`}
          icon={CheckCircle2}
        />
        <StatCard title="Matérias" value={String(subjects.length)} icon={BookOpen} />
        <StatCard
          title="Progresso da meta"
          value={`${progress}%`}
          hint="da meta semanal"
          icon={Target}
          iconClassName="bg-accent/15 text-accent"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Meta da semana + última semana */}
        <Card className="animate-fade-in-up">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Sua semana</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/estatisticas">
                Ver estatísticas <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Meta semanal</span>
                <span className="font-medium">
                  {formatMinutes(weekMinutes)} / {weeklyGoalHours}h
                </span>
              </div>
              <Progress value={progress} />
            </div>

            <div className="flex items-end justify-between gap-2">
              {week.map(({ date, minutes }) => {
                const [y, m, d] = date.split("-").map(Number);
                const weekday = new Date(y, m - 1, d).getDay();
                const height = minutes > 0 ? Math.max(12, (minutes / maxDay) * 72) : 4;
                return (
                  <div key={date} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-20 w-full items-end justify-center">
                      <div
                        className="w-full max-w-8 rounded-md bg-primary/80 transition-all duration-500"
                        style={{ height: `${height}px`, opacity: minutes > 0 ? 1 : 0.25 }}
                        title={formatMinutes(minutes)}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {WEEKDAY_LETTERS[weekday]}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Próximas tarefas */}
        <Card className="animate-fade-in-up">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Próximas tarefas</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/tarefas">
                Ver todas <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {nextTasks.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Nenhuma tarefa pendente. Crie uma tarefa para começar.
                </p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => setTaskDialogOpen(true)}>
                  <Plus /> Criar tarefa
                </Button>
              </div>
            ) : (
              nextTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  subject={subjects.find((s) => s.id === task.subjectId)}
                  onToggle={toggleTask}
                  compact
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Atalho para o Pomodoro */}
      <Card className="mt-6 animate-fade-in-up border-primary/30 bg-primary/5">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Timer className="h-6 w-6" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold">Pronto para focar?</p>
              <p className="text-sm text-muted-foreground">
                Inicie um ciclo de Pomodoro de 25 minutos e registre seu progresso.
              </p>
            </div>
          </div>
          <Button asChild>
            <Link href="/pomodoro">
              Iniciar Pomodoro <ArrowRight />
            </Link>
          </Button>
        </CardContent>
      </Card>

      <TaskDialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen} />
    </div>
  );
}
