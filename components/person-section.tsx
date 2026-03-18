import type { PersonSectionView } from "@/lib/types";

import { HabitList } from "@/components/habit-list";
import { cn } from "@/lib/utils";

type PersonSectionProps = {
  person: PersonSectionView;
  currentPersonId: string;
  today: string;
  groupId: string;
};

export function PersonSection({ person, currentPersonId, today, groupId }: PersonSectionProps) {
  return (
    <section className="rounded-[28px] border border-border/80 bg-muted/45 p-4">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{person.name}</h2>
          <p className="text-sm text-foreground/60">
            {person.completedCount}/{person.totalCount || 0} habits done today
          </p>
        </div>
        <div
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold",
            person.allDone ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
          )}
        >
          {person.allDone ? "All done" : `${person.missedCount} left`}
        </div>
      </div>

      <div className="mb-4 h-2 overflow-hidden rounded-full bg-card">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            person.allDone ? "bg-success" : "bg-accent"
          )}
          style={{ width: `${person.completionPercentage}%` }}
        />
      </div>

      <HabitList habits={person.habits} currentPersonId={currentPersonId} ownerId={person.id} today={today} groupId={groupId} />
    </section>
  );
}
