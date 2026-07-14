"use client";

import { useStudy } from "@/context/study-context";
import { PageHeader } from "@/components/layout/page-header";
import { StudyCalendar } from "@/components/calendar/study-calendar";

export default function CalendarPage() {
  const { hydrated } = useStudy();
  if (!hydrated) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Calendário"
        description="Visualize os dias em que você estudou. Quanto mais escuro o dia, mais tempo de estudo."
      />
      <StudyCalendar />
    </div>
  );
}
