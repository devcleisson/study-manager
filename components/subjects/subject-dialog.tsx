"use client";

import { useEffect, useState } from "react";
import { useStudy } from "@/context/study-context";
import { SUBJECT_COLORS, type Subject } from "@/lib/types";
import { cn } from "@/lib/utils";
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
import { Textarea } from "@/components/ui/textarea";

interface SubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Se informado, o modal entra em modo de edição. */
  subject?: Subject | null;
}

export function SubjectDialog({ open, onOpenChange, subject }: SubjectDialogProps) {
  const { addSubject, updateSubject } = useStudy();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<string>(SUBJECT_COLORS[0]);

  const isEditing = Boolean(subject);

  useEffect(() => {
    if (open) {
      setName(subject?.name ?? "");
      setDescription(subject?.description ?? "");
      setColor(subject?.color ?? SUBJECT_COLORS[0]);
    }
  }, [open, subject]);

  function handleSubmit() {
    const trimmed = name.trim();
    if (!trimmed) return;

    if (isEditing && subject) {
      updateSubject(subject.id, { name: trimmed, description: description.trim() || undefined, color });
    } else {
      addSubject({ name: trimmed, description: description.trim() || undefined, color });
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar matéria" : "Nova matéria"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize as informações da matéria."
              : "Adicione uma matéria para organizar suas tarefas e sessões de estudo."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="subject-name">Nome</Label>
            <Input
              id="subject-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Matemática"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="subject-description">Descrição (opcional)</Label>
            <Textarea
              id="subject-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex.: Foco em álgebra e geometria para o vestibular"
            />
          </div>

          <div className="grid gap-2">
            <Label>Cor</Label>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Selecionar cor ${c}`}
                  aria-pressed={color === c}
                  className={cn(
                    "h-8 w-8 rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    color === c && "ring-2 ring-ring ring-offset-2 ring-offset-card"
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!name.trim()}>
            {isEditing ? "Salvar alterações" : "Criar matéria"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
