"use client";

import { BookOpen, Clock, Pencil, Trash2 } from "lucide-react";
import type { Subject } from "@/lib/types";
import { formatMinutes } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface SubjectCardProps {
  subject: Subject;
  pendingCount: number;
  completedCount: number;
  studiedMinutes: number;
  onEdit: (subject: Subject) => void;
  onDelete: (subject: Subject) => void;
}

export function SubjectCard({
  subject,
  pendingCount,
  completedCount,
  studiedMinutes,
  onEdit,
  onDelete,
}: SubjectCardProps) {
  const total = pendingCount + completedCount;
  const progress = total > 0 ? (completedCount / total) * 100 : 0;

  return (
    <Card className="group animate-fade-in-up transition-shadow hover:shadow-md">
      <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${subject.color}22`, color: subject.color }}
          >
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <CardTitle className="text-base">{subject.name}</CardTitle>
            {subject.description && (
              <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                {subject.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            aria-label={`Editar ${subject.name}`}
            onClick={() => onEdit(subject)}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            aria-label={`Excluir ${subject.name}`}
            onClick={() => onDelete(subject)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {completedCount}/{total} tarefas concluídas
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {formatMinutes(studiedMinutes)}
          </span>
        </div>
        <Progress value={progress} indicatorClassName="transition-all" />
      </CardContent>
    </Card>
  );
}
