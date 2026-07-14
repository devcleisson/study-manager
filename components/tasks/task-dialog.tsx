"use client";

import { useEffect, useState } from "react";
import { useStudy } from "@/context/study-context";
import type { Task } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Se informado, o modal entra em modo de edição. */
  task?: Task | null;
  /** Matéria pré-selecionada ao criar. */
  defaultSubjectId?: string;
}

export function TaskDialog({ open, onOpenChange, task, defaultSubjectId }: TaskDialogProps) {
  const { subjects, addTask, updateTask } = useStudy();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [dueDate, setDueDate] = useState("");

  const isEditing = Boolean(task);

  useEffect(() => {
    if (open) {
      setTitle(task?.title ?? "");
      setDescription(task?.description ?? "");
      setSubjectId(task?.subjectId ?? defaultSubjectId ?? subjects[0]?.id ?? "");
      setDueDate(task?.dueDate ?? "");
    }
  }, [open, task, defaultSubjectId, subjects]);

  function handleSubmit() {
    const trimmed = title.trim();
    if (!trimmed || !subjectId) return;

    const data = {
      title: trimmed,
      description: description.trim() || undefined,
      subjectId,
      dueDate: dueDate || undefined,
    };

    if (isEditing && task) {
      updateTask(task.id, data);
    } else {
      addTask(data);
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar tarefa" : "Nova tarefa"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize as informações da tarefa."
              : "Crie uma tarefa vinculada a uma matéria."}
          </DialogDescription>
        </DialogHeader>

        {subjects.length === 0 ? (
          <p className="rounded-md bg-muted p-4 text-sm text-muted-foreground">
            Cadastre uma matéria primeiro para poder criar tarefas.
          </p>
        ) : (
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="task-title">Título</Label>
              <Input
                id="task-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Resolver lista de exercícios 3"
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="task-subject">Matéria</Label>
              <Select
                id="task-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="task-due">Prazo (opcional)</Label>
              <Input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="task-description">Descrição (opcional)</Label>
              <Textarea
                id="task-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detalhes da tarefa..."
              />
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!title.trim() || !subjectId}>
            {isEditing ? "Salvar alterações" : "Criar tarefa"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
