"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Flame } from "lucide-react";
import { useStudy } from "@/context/study-context";
import { minutesByDate } from "@/lib/stats";
import { cn, formatDateLong, formatMinutes, toDateKey, todayKey } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

export function StudyCalendar() {
  const { sessions, subjects } = useStudy();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selected, setSelected] = useState<string>(todayKey());

  const byDate = useMemo(() => minutesByDate(sessions), [sessions]);
  const maxMinutes = useMemo(
    () => Math.max(60, ...Array.from(byDate.values())),
    [byDate]
  );

  const days = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1);
    // Alinha com semana começando na segunda-feira.
    const offset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (string | null)[] = Array(offset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(toDateKey(new Date(year, month, d)));
    }
    return cells;
  }, [cursor]);

  const monthLabel = cursor.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const selectedSessions = sessions.filter((s) => s.date === selected);
  const selectedMinutes = byDate.get(selected) ?? 0;
  const today = todayKey();

  const subjectName = (id?: string) =>
    id ? subjects.find((s) => s.id === id)?.name ?? "Matéria removida" : "Estudo geral";
  const subjectColor = (id?: string) =>
    id ? subjects.find((s) => s.id === id)?.color : undefined;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card className="animate-fade-in-up">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="font-display capitalize">{monthLabel}</CardTitle>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="icon"
              aria-label="Mês anterior"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Próximo mês"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS.map((d) => (
              <div key={d} className="pb-1 text-center text-xs font-medium text-muted-foreground">
                {d}
              </div>
            ))}
            {days.map((dateKey, i) => {
              if (!dateKey) return <div key={`empty-${i}`} />;
              const minutes = byDate.get(dateKey) ?? 0;
              const intensity = minutes > 0 ? 0.25 + 0.75 * Math.min(1, minutes / maxMinutes) : 0;
              const isToday = dateKey === today;
              const isSelected = dateKey === selected;
              const dayNumber = Number(dateKey.slice(-2));

              return (
                <button
                  key={dateKey}
                  onClick={() => setSelected(dateKey)}
                  aria-label={`${formatDateLong(dateKey)}${minutes > 0 ? `, ${formatMinutes(minutes)} de estudo` : ""}`}
                  aria-pressed={isSelected}
                  className={cn(
                    "relative flex aspect-square flex-col items-center justify-center rounded-md text-sm transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected && "ring-2 ring-ring",
                    isToday && "font-bold"
                  )}
                  style={
                    minutes > 0
                      ? { backgroundColor: `hsl(var(--primary) / ${intensity.toFixed(2)})` }
                      : undefined
                  }
                >
                  <span
                    className={cn(
                      minutes > 0 && intensity > 0.55
                        ? "text-primary-foreground"
                        : "text-foreground",
                      isToday && "underline decoration-2 underline-offset-2"
                    )}
                  >
                    {dayNumber}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-end gap-2 text-xs text-muted-foreground">
            <span>Menos</span>
            {[0.15, 0.4, 0.65, 1].map((op) => (
              <span
                key={op}
                className="h-3 w-3 rounded-sm"
                style={{ backgroundColor: `hsl(var(--primary) / ${op})` }}
              />
            ))}
            <span>Mais</span>
          </div>
        </CardContent>
      </Card>

      <Card className="animate-fade-in-up">
        <CardHeader>
          <CardTitle className="text-base capitalize">{formatDateLong(selected)}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {selectedMinutes > 0 ? (
            <>
              <Badge className="gap-1.5">
                <Flame className="h-3.5 w-3.5" />
                {formatMinutes(selectedMinutes)} estudados
              </Badge>
              <ul className="space-y-2">
                {selectedSessions.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between rounded-md border p-2.5 text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: subjectColor(s.subjectId) ?? "hsl(var(--muted-foreground))" }}
                      />
                      {subjectName(s.subjectId)}
                    </span>
                    <span className="text-muted-foreground">{formatMinutes(s.minutes)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Nenhuma sessão de estudo registrada neste dia. Conclua um ciclo de Pomodoro para
              registrar seu tempo.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
