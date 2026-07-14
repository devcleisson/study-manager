"use client";

import { CalendarDays, Check, Pencil, Trash2 } from "lucide-react";
import type { Subject, Task } from "@/lib/types";
import { cn, formatDateShort, todayKey } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface TaskItemProps {
  task: Task;
  subject?: Subject;
  onToggle: (id: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  compact?: boolean;
}

export function TaskItem({ task, subject, onToggle, onEdit, onDelete, compact }: TaskItemProps) {
  const overdue = Boolean(task.dueDate && !task.completed && task.dueDate < todayKey());

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-lg border bg-card p-3 transition-colors animate-fade-in-up",
        task.completed && "opacity-70"
      )}
    >
      <button
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? "Marcar como pendente" : "Marcar como concluída"}
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          task.completed
            ? "border-primary bg-primary text-primary-foreground"
            : "border-muted-foreground/40 hover:border-primary"
        )}
      >
        {task.completed && <Check className="h-3 w-3" strokeWidth={3} />}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "text-sm font-medium leading-snug",
            task.completed && "text-muted-foreground line-through"
          )}
        >
          {task.title}
        </p>
        {!compact && task.description && (
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {subject && (
            <Badge
              variant="outline"
              className="gap-1.5 font-normal"
              style={{ borderColor: `${subject.color}66`, color: subject.color }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: subject.color }} />
              {subject.name}
            </Badge>
          )}
          {task.dueDate && (
            <span
              className={cn(
                "flex items-center gap-1 text-xs",
                overdue ? "font-medium text-destructive" : "text-muted-foreground"
              )}
            >
              <CalendarDays className="h-3 w-3" />
              {formatDateShort(task.dueDate)}
              {overdue && " · atrasada"}
            </span>
          )}
        </div>
      </div>

      {(onEdit || onDelete) && (
        <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          {onEdit && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              aria-label="Editar tarefa"
              onClick={() => onEdit(task)}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive hover:text-destructive"
              aria-label="Excluir tarefa"
              onClick={() => onDelete(task)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
