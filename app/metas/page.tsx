"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Target, TrendingUp } from "lucide-react";
import { useStudy } from "@/context/study-context";
import { goalProgress, lastNWeeks, minutesThisWeek } from "@/lib/stats";
import { formatMinutes } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";

export default function GoalsPage() {
  const { sessions, weeklyGoalHours, setWeeklyGoal, hydrated } = useStudy();
  const [input, setInput] = useState(String(weeklyGoalHours));
  const [saved, setSaved] = useState(false);

  useEffect(() => setInput(String(weeklyGoalHours)), [weeklyGoalHours]);

  if (!hydrated) return null;

  const weekMinutes = minutesThisWeek(sessions);
  const progress = goalProgress(sessions, weeklyGoalHours);
  const remaining = Math.max(0, weeklyGoalHours * 60 - weekMinutes);
  const weeks = lastNWeeks(sessions, 4);
  const goalMinutes = weeklyGoalHours * 60;

  function handleSave() {
    const hours = Number(input);
    if (Number.isNaN(hours) || hours < 0) return;
    setWeeklyGoal(hours);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Metas"
        description="Defina quantas horas você quer estudar por semana e acompanhe seu progresso."
      />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Definir meta */}
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" /> Meta semanal
            </CardTitle>
            <CardDescription>Horas de estudo que você pretende cumprir por semana.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="goal-hours">Horas por semana</Label>
              <div className="flex gap-2">
                <Input
                  id="goal-hours"
                  type="number"
                  min={0}
                  max={112}
                  step={0.5}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  className="max-w-32"
                />
                <Button onClick={handleSave}>Salvar meta</Button>
              </div>
              {saved && (
                <p className="flex items-center gap-1 text-sm text-primary">
                  <CheckCircle2 className="h-4 w-4" /> Meta salva
                </p>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              Dica: comece com uma meta realista e aumente aos poucos. Consistência vale mais do
              que intensidade.
            </p>
          </CardContent>
        </Card>

        {/* Progresso atual */}
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" /> Esta semana
            </CardTitle>
            <CardDescription>Seu progresso na meta atual.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="font-display text-4xl font-bold">{progress}%</span>
              <span className="text-sm text-muted-foreground">
                {formatMinutes(weekMinutes)} de {weeklyGoalHours}h
              </span>
            </div>
            <Progress value={progress} className="h-3" />
            <p className="text-sm text-muted-foreground">
              {progress >= 100
                ? "Meta da semana concluída. Excelente!"
                : `Faltam ${formatMinutes(remaining)} para bater a meta.`}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Histórico das últimas semanas */}
      <Card className="mt-6 animate-fade-in-up">
        <CardHeader>
          <CardTitle>Últimas 4 semanas</CardTitle>
          <CardDescription>Comparação entre horas estudadas e a meta atual.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {weeks.map(({ label, minutes }, i) => {
            const pct = goalMinutes > 0 ? Math.min(100, (minutes / goalMinutes) * 100) : 0;
            const isCurrent = i === weeks.length - 1;
            return (
              <div key={label}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className={isCurrent ? "font-medium" : "text-muted-foreground"}>
                    Semana de {label}
                    {isCurrent && " (atual)"}
                  </span>
                  <span className="text-muted-foreground">{formatMinutes(minutes)}</span>
                </div>
                <Progress value={pct} indicatorClassName={pct >= 100 ? "bg-accent" : undefined} />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
