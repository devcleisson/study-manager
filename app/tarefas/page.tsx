"use client";

import { useMemo, useState } from "react";
import { ListTodo, Plus, Search } from "lucide-react";
import { useStudy } from "@/context/study-context";
import type { Task } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { TaskItem } from "@/components/tasks/task-item";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

type StatusFilter = "all" | "pending" | "completed";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "pending", label: "Pendentes" },
  { value: "completed", label: "Concluídas" },
];

export default function TasksPage() {
  const { tasks, subjects, toggleTask, deleteTask, hydrated } = useStudy();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [subjectFilter, setSubjectFilter] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (status === "pending" && t.completed) return false;
        if (status === "completed" && !t.completed) return false;
        if (subjectFilter !== "all" && t.subjectId !== subjectFilter) return false;
        if (q && !t.title.toLowerCase().includes(q) && !t.description?.toLowerCase().includes(q))
          return false;
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999");
      });
  }, [tasks, query, status, subjectFilter]);

  const pendingCount = tasks.filter((t) => !t.completed).length;

  if (!hydrated) return null;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Tarefas"
        description={
          pendingCount > 0
            ? `Você tem ${pendingCount} ${pendingCount === 1 ? "tarefa pendente" : "tarefas pendentes"}.`
            : "Nenhuma tarefa pendente. Bom trabalho!"
        }
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus /> Nova tarefa
          </Button>
        }
      />

      {/* Filtros */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar tarefas..."
            className="pl-9"
          />
        </div>

        <div className="flex gap-3">
          <div className="flex rounded-md border bg-card p-0.5 shadow-sm" role="tablist">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                role="tab"
                aria-selected={status === opt.value}
                onClick={() => setStatus(opt.value)}
                className={cn(
                  "rounded px-3 py-1.5 text-sm font-medium transition-colors",
                  status === opt.value
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-44"
            aria-label="Filtrar por matéria"
          >
            <option value="all">Todas as matérias</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Lista */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <ListTodo className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 font-medium">
            {tasks.length === 0 ? "Nenhuma tarefa criada" : "Nenhum resultado"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {tasks.length === 0
              ? "Crie tarefas para acompanhar o que precisa estudar."
              : "Tente ajustar os filtros ou a pesquisa."}
          </p>
          {tasks.length === 0 && (
            <Button className="mt-4" onClick={() => setDialogOpen(true)}>
              <Plus /> Criar tarefa
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              subject={subjects.find((s) => s.id === task.subjectId)}
              onToggle={toggleTask}
              onEdit={(t) => {
                setEditing(t);
                setDialogOpen(true);
              }}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      <TaskDialog open={dialogOpen} onOpenChange={setDialogOpen} task={editing} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Excluir "${deleting?.title}"?`}
        description="A tarefa será removida permanentemente."
        onConfirm={() => deleting && deleteTask(deleting.id)}
      />
    </div>
  );
}
