"use client";

import { useMemo, useState } from "react";
import { BookOpen, Plus, Search } from "lucide-react";
import { useStudy } from "@/context/study-context";
import { minutesBySubject } from "@/lib/stats";
import type { Subject } from "@/lib/types";
import { PageHeader } from "@/components/layout/page-header";
import { SubjectCard } from "@/components/subjects/subject-card";
import { SubjectDialog } from "@/components/subjects/subject-dialog";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";

export default function SubjectsPage() {
  const { subjects, tasks, sessions, deleteSubject, hydrated } = useStudy();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);
  const [query, setQuery] = useState("");

  const bySubject = useMemo(() => minutesBySubject(sessions), [sessions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) => s.name.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q)
    );
  }, [subjects, query]);

  if (!hydrated) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Matérias"
        description="Cadastre, edite e organize as matérias que você estuda."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus /> Nova matéria
          </Button>
        }
      />

      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filtrar matérias..."
          className="pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 font-medium">
            {subjects.length === 0 ? "Nenhuma matéria cadastrada" : "Nenhum resultado"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {subjects.length === 0
              ? "Crie sua primeira matéria para começar a organizar os estudos."
              : "Tente ajustar a pesquisa."}
          </p>
          {subjects.length === 0 && (
            <Button className="mt-4" onClick={() => setDialogOpen(true)}>
              <Plus /> Criar matéria
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((subject) => {
            const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
            const completed = subjectTasks.filter((t) => t.completed).length;
            return (
              <SubjectCard
                key={subject.id}
                subject={subject}
                pendingCount={subjectTasks.length - completed}
                completedCount={completed}
                studiedMinutes={bySubject.get(subject.id) ?? 0}
                onEdit={(s) => {
                  setEditing(s);
                  setDialogOpen(true);
                }}
                onDelete={setDeleting}
              />
            );
          })}
        </div>
      )}

      <SubjectDialog open={dialogOpen} onOpenChange={setDialogOpen} subject={editing} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Excluir "${deleting?.name}"?`}
        description="A matéria e todas as suas tarefas serão removidas permanentemente. As horas já estudadas continuarão contando nas estatísticas gerais."
        onConfirm={() => deleting && deleteSubject(deleting.id)}
      />
    </div>
  );
}
