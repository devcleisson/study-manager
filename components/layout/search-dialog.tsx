"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, CheckCircle2, Circle, Search } from "lucide-react";
import { useStudy } from "@/context/study-context";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const { subjects, tasks } = useStudy();
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const normalized = query.trim().toLowerCase();

  const subjectResults = useMemo(() => {
    if (!normalized) return [];
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(normalized) ||
        s.description?.toLowerCase().includes(normalized)
    );
  }, [subjects, normalized]);

  const taskResults = useMemo(() => {
    if (!normalized) return [];
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(normalized) ||
        t.description?.toLowerCase().includes(normalized)
    );
  }, [tasks, normalized]);

  const subjectName = (id: string) => subjects.find((s) => s.id === id)?.name ?? "Sem matéria";

  function go(path: string) {
    onOpenChange(false);
    router.push(path);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-24 max-w-xl translate-y-0 gap-0 p-0">
        <DialogTitle className="sr-only">Pesquisar</DialogTitle>
        <div className="flex items-center gap-2 border-b px-4">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar matérias e tarefas..."
            className="h-12 border-0 shadow-none focus-visible:ring-0"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {!normalized && (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              Digite para encontrar matérias e tarefas rapidamente.
            </p>
          )}

          {normalized && subjectResults.length === 0 && taskResults.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              Nenhum resultado para &ldquo;{query}&rdquo;.
            </p>
          )}

          {subjectResults.length > 0 && (
            <div className="mb-2">
              <p className="px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Matérias
              </p>
              {subjectResults.map((s) => (
                <button
                  key={s.id}
                  onClick={() => go("/materias")}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-secondary"
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                    style={{ backgroundColor: `${s.color}22`, color: s.color }}
                  >
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <span className="truncate font-medium">{s.name}</span>
                </button>
              ))}
            </div>
          )}

          {taskResults.length > 0 && (
            <div>
              <p className="px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Tarefas
              </p>
              {taskResults.map((t) => (
                <button
                  key={t.id}
                  onClick={() => go("/tarefas")}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-secondary"
                >
                  {t.completed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <span
                    className={cn("truncate font-medium", t.completed && "text-muted-foreground line-through")}
                  >
                    {t.title}
                  </span>
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                    {subjectName(t.subjectId)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
