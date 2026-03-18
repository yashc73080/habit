"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { addHabitAction } from "@/lib/actions";

export function AddHabitForm({ groupId, personId }: { groupId: string; personId: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-wrap gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);

        const formData = new FormData();
        formData.append("groupId", groupId);
        formData.append("personId", personId);
        formData.append("name", name);

        startTransition(async () => {
          const result = await addHabitAction(formData);

          if (result.error) {
            setError(result.error);
            return;
          }

          setName("");
          router.refresh();
        });
      }}
    >
      <input type="hidden" name="groupId" value={groupId} />
      <input type="hidden" name="personId" value={personId} />
      <input
        name="name"
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Add a habit"
        className="h-12 min-w-0 flex-1 rounded-2xl border border-border bg-card px-4 outline-none transition focus:border-accent"
      />
      <button
        type="submit"
        disabled={isPending}
        className="h-12 rounded-2xl bg-accent px-5 text-sm font-semibold text-white disabled:opacity-60"
      >
        Add
      </button>
      {error ? <p className="basis-full text-sm text-warning">{error}</p> : null}
    </form>
  );
}
