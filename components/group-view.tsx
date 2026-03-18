import { Copy, Users } from "lucide-react";

import { AddHabitForm } from "@/components/add-habit-form";
import { PersonSection } from "@/components/person-section";
import type { GroupViewModel } from "@/lib/types";
import { getDisplayDate } from "@/lib/utils";

export function GroupView({
  group,
  currentPersonId,
  currentPersonName
}: {
  group: GroupViewModel;
  currentPersonId: string;
  currentPersonName: string;
}) {
  const completedPersons = group.persons.filter((person) => person.allDone).length;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-4">
      <header className="sticky top-0 z-20 mb-4 rounded-[28px] border border-border/80 bg-card/90 p-4 shadow-soft backdrop-blur">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-accent">
              {getDisplayDate(group.today)}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">{group.groupName}</h1>
            <p className="text-sm text-foreground/65">
              {completedPersons}/{group.persons.length} people completed everything today.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl bg-muted/70 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <Users size={16} />
              Group snapshot
            </div>
            <p className="text-sm leading-6 text-foreground/70">
              {group.incompletePersons.length > 0
                ? `${group.incompletePersons.join(", ")} still have habits left today.`
                : "Everyone is fully done for today."}
            </p>
          </div>
          <div className="rounded-3xl bg-muted/70 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <Copy size={16} />
              Group ID
            </div>
            <p className="break-all text-xs text-foreground/65">{group.groupId}</p>
            <p className="mt-2 text-xs text-foreground/55">Share this once so friends can join.</p>
          </div>
        </div>

        <div className="mt-4 rounded-3xl bg-accent/8 p-4">
          <div className="mb-3">
            <p className="text-sm font-semibold">Add your habits</p>
            <p className="text-sm text-foreground/65">
              You are viewing as {currentPersonName}. New habits are saved once and reused daily.
            </p>
          </div>
          <AddHabitForm groupId={group.groupId} personId={currentPersonId} />
        </div>
      </header>

      <div className="space-y-4">
        {group.persons.map((person) => (
          <PersonSection key={person.id} person={person} currentPersonId={currentPersonId} today={group.today} groupId={group.groupId} />
        ))}
      </div>
    </div>
  );
}
