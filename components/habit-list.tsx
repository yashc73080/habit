import type { HabitView } from "@/lib/types";

import { HabitItem } from "@/components/habit-item";

type HabitListProps = {
  habits: HabitView[];
  currentPersonId: string;
  ownerId: string;
  today: string;
  groupId: string;
};

export function HabitList({ habits, currentPersonId, ownerId, today, groupId }: HabitListProps) {
  if (habits.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card/70 px-4 py-5 text-sm text-foreground/60">
        No habits yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {habits.map((habit) => (
        <HabitItem
          key={habit.id}
          habitId={habit.id}
          name={habit.name}
          completedToday={habit.completedToday}
          streak={habit.streak}
          canToggle={true}
          today={today}
          groupId={groupId}
        />
      ))}
    </div>
  );
}
