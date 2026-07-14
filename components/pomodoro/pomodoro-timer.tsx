"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Coffee, Flame, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { useStudy } from "@/context/study-context";
import { todayKey } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const FOCUS_MINUTES = 25;
const BREAK_MINUTES = 5;

type Mode = "focus" | "break";

export function PomodoroTimer() {
  const { subjects, addSession } = useStudy();
  const [mode, setMode] = useState<Mode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_MINUTES * 60);
  const [running, setRunning] = useState(false);
  const [completedToday, setCompletedToday] = useState(0);
  const [subjectId, setSubjectId] = useState<string>("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSeconds = (mode === "focus" ? FOCUS_MINUTES : BREAK_MINUTES) * 60;

  const finishCycle = useCallback(() => {
    if (mode === "focus") {
      addSession({
        date: todayKey(),
        minutes: FOCUS_MINUTES,
        subjectId: subjectId || undefined,
      });
      setCompletedToday((n) => n + 1);
      setMode("break");
      setSecondsLeft(BREAK_MINUTES * 60);
    } else {
      setMode("focus");
      setSecondsLeft(FOCUS_MINUTES * 60);
    }
    setRunning(false);
  }, [mode, subjectId, addSession]);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  useEffect(() => {
    if (secondsLeft <= 0 && running) {
      finishCycle();
    }
  }, [secondsLeft, running, finishCycle]);

  function reset() {
    setRunning(false);
    setSecondsLeft(totalSeconds);
  }

  function skip() {
    setRunning(false);
    finishCycle();
  }

  const minutes = Math.floor(Math.max(0, secondsLeft) / 60);
  const seconds = Math.max(0, secondsLeft) % 60;
  const progress = 1 - secondsLeft / totalSeconds;

  // Anel de progresso (SVG)
  const RADIUS = 120;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const dashOffset = CIRCUMFERENCE * (1 - progress);

  const modeLabel = mode === "focus" ? "Foco" : "Pausa";
  const timeLabel = useMemo(
    () => `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
    [minutes, seconds]
  );

  return (
    <Card className="mx-auto w-full max-w-md animate-fade-in-up">
      <CardContent className="flex flex-col items-center gap-6 p-6 sm:p-8">
        <Badge variant={mode === "focus" ? "default" : "secondary"} className="gap-1.5 px-3 py-1">
          {mode === "focus" ? <Flame className="h-3.5 w-3.5" /> : <Coffee className="h-3.5 w-3.5" />}
          {modeLabel} · {mode === "focus" ? FOCUS_MINUTES : BREAK_MINUTES} min
        </Badge>

        {/* Anel do timer */}
        <div className="relative">
          <svg width="280" height="280" viewBox="0 0 280 280" role="timer" aria-label={`${modeLabel}: ${timeLabel} restantes`}>
            <circle
              cx="140"
              cy="140"
              r={RADIUS}
              fill="none"
              strokeWidth="10"
              className="stroke-secondary"
            />
            <circle
              cx="140"
              cy="140"
              r={RADIUS}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 140 140)"
              className={
                mode === "focus"
                  ? "stroke-primary transition-[stroke-dashoffset] duration-1000 ease-linear"
                  : "stroke-accent transition-[stroke-dashoffset] duration-1000 ease-linear"
              }
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-6xl font-bold tabular-nums tracking-tight">
              {timeLabel}
            </span>
            <span className="mt-1 text-sm text-muted-foreground">
              {completedToday} {completedToday === 1 ? "ciclo concluído" : "ciclos concluídos"} nesta sessão
            </span>
          </div>
        </div>

        {/* Matéria em foco */}
        <div className="grid w-full gap-2">
          <Label htmlFor="pomodoro-subject">Matéria em foco (opcional)</Label>
          <Select
            id="pomodoro-subject"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            disabled={running}
          >
            <option value="">Estudo geral</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </div>

        {/* Controles */}
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={reset} aria-label="Reiniciar">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button
            size="lg"
            className="h-14 w-36 text-base"
            onClick={() => setRunning((r) => !r)}
          >
            {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            {running ? "Pausar" : "Iniciar"}
          </Button>
          <Button variant="outline" size="icon" onClick={skip} aria-label="Pular etapa">
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Cada ciclo de foco concluído registra {FOCUS_MINUTES} minutos nas suas estatísticas.
        </p>
      </CardContent>
    </Card>
  );
}
