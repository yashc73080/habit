"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TrendingUp } from "lucide-react";

import { AddPersonForm } from "@/components/add-person-form";
import { GroupLinkCard } from "@/components/group-link-card";
import { GroupView } from "@/components/group-view";
import type { GroupViewModel } from "@/lib/types";

type GroupPageProps = {
  group: GroupViewModel;
};

export function GroupPage({ group }: GroupPageProps) {
  const [personId, setPersonId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const storedPersonId = localStorage.getItem("personId");
    setPersonId(storedPersonId);
  }, []);

  function handlePersonAdded(newPersonId: string) {
    localStorage.setItem("personId", newPersonId);
    setPersonId(newPersonId);
    window.location.reload(); // Refresh to show updated group data
  }

  function handlePersonChange(newPersonId: string) {
    localStorage.setItem("personId", newPersonId);
    setPersonId(newPersonId);
  }

  // Wait for client-side hydration
  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  // Check if current person is a member of this group
  const isMember = personId && group.persons.some((p) => p.id === personId);
  const currentPerson = isMember ? group.persons.find((p) => p.id === personId) : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-4xl space-y-6 p-4">
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{group.groupName}</h1>
            <p className="text-sm text-gray-500">
              {group.persons.length} {group.persons.length === 1 ? "person" : "people"}
            </p>
          </div>

          <GroupLinkCard groupId={group.groupId} groupName={group.groupName} />

          <Link
            href={`/group/${group.groupId}/progress`}
            className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-medium transition hover:bg-accent/5 hover:border-accent"
          >
            <TrendingUp size={18} />
            View Progress Chart
          </Link>
        </div>

        {!isMember ? (
          <AddPersonForm groupId={group.groupId} onSuccess={handlePersonAdded} />
        ) : (
          <div className="space-y-6">
            {/* Person Selector */}
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <label htmlFor="personSelect" className="block text-sm font-medium text-gray-700">
                Viewing as
              </label>
              <select
                id="personSelect"
                value={personId || ""}
                onChange={(e) => handlePersonChange(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {group.persons.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Group View */}
            <GroupView
              group={group}
              currentPersonId={personId || ""}
              currentPersonName={currentPerson?.name || ""}
            />
          </div>
        )}
      </div>
    </div>
  );
}
