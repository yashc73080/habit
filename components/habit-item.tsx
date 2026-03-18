"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Pencil, Trash2, X, Check } from "lucide-react";

import { toggleHabitAction, deleteHabitAction, editHabitAction } from "@/lib/actions";
import { cn } from "@/lib/utils";

type HabitItemProps = {
  habitId: string;
  name: string;
  completedToday: boolean;
  streak: number;
  canToggle: boolean;
  today: string;
  groupId: string;
};

export function HabitItem({
  habitId,
  name,
  completedToday,
  streak,
  canToggle,
  today,
  groupId
}: HabitItemProps) {
  const router = useRouter();
  const [checked, setChecked] = useState(completedToday);
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(name);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm(`Delete "${name}"? This will remove all history.`)) {
      return;
    }

    const formData = new FormData();
    formData.append("habitId", habitId);
    formData.append("groupId", groupId);

    startTransition(async () => {
      await deleteHabitAction(formData);
      router.refresh();
    });
  }

  function handleEdit() {
    const formData = new FormData();
    formData.append("habitId", habitId);
    formData.append("groupId", groupId);
    formData.append("name", editedName.trim());

    if (!editedName.trim()) {
      return;
    }

    startTransition(async () => {
      const result = await editHabitAction(formData);
      if (!result.error) {
        setIsEditing(false);
        router.refresh();
      }
    });
  }

  if (isEditing) {
    return (
      <div className="flex items-center gap-2 rounded-3xl border border-border/80 bg-card px-3 py-3">
        <input
          type="text"
          value={editedName}
          onChange={(e) => setEditedName(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          autoFocus
          onKeyDown={(e) => {
            if (e.key === "Enter") handleEdit();
            if (e.key === "Escape") {
              setIsEditing(false);
              setEditedName(name);
            }
          }}
        />
        <button
          type="button"
          onClick={handleEdit}
          disabled={isPending}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-white transition hover:bg-accent/90 disabled:opacity-60"
          aria-label="Save"
        >
          <Check size={16} />
        </button>
        <button
          type="button"
          onClick={() => {
            setIsEditing(false);
            setEditedName(name);
          }}
          disabled={isPending}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-foreground/60 transition hover:bg-muted/80 disabled:opacity-60"
          aria-label="Cancel"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-3xl border border-border/80 bg-card px-3 py-3 transition",
        checked && "border-accent/40 bg-accent/5"
      )}
    >
      <button
        type="button"
        disabled={!canToggle || isPending}
        onClick={() => {
          const nextChecked = !checked;
          setChecked(nextChecked);

          const formData = new FormData();
          formData.append("habitId", habitId);
          formData.append("groupId", groupId);
          formData.append("completed", String(nextChecked));
          formData.append("date", today);

          startTransition(async () => {
            const result = await toggleHabitAction(formData);

            if (result.error) {
              setChecked(!nextChecked);
              return;
            }

            router.refresh();
          });
        }}
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-sm font-semibold transition",
          checked
            ? "border-accent bg-accent text-white"
            : "border-border bg-muted text-foreground/60",
          !canToggle && "cursor-default opacity-70"
        )}
        aria-pressed={checked}
        aria-label={`${checked ? "Uncheck" : "Check"} ${name}`}
      >
        {checked ? "Done" : "Tap"}
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium">{name}</p>
        <p className="text-xs text-foreground/55">
          {streak > 0 ? `${streak} day streak` : "Start today"}
        </p>
      </div>

      <div
        className={cn(
          "rounded-full px-3 py-1 text-xs font-semibold",
          checked ? "bg-success/10 text-success" : "bg-muted text-foreground/60"
        )}
      >
        {checked ? "Complete" : "Open"}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground/40 transition hover:bg-muted hover:text-foreground/70"
          aria-label="Edit habit"
        >
          <Pencil size={14} />
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={isPending}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground/40 transition hover:bg-warning/10 hover:text-warning disabled:opacity-60"
          aria-label="Delete habit"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
