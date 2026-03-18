"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { getTodayDate } from "@/lib/utils";

type ActionResult = {
  error?: string;
  success?: string;
  data?: Record<string, string>;
};

export async function createGroupAction(formData: FormData): Promise<ActionResult> {
  const name = String(formData.get("name") ?? "").trim();

  if (!name) {
    return { error: "Add a group name first." };
  }

  try {
    const createdGroups = await db<{ id: string }[]>`
      insert into public.groups (name)
      values (${name})
      returning id::text as id
    `;

    const group = createdGroups[0];

    if (!group) {
      return { error: "Unable to create group." };
    }

    return { success: "Group created.", data: { groupId: group.id } };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unable to create group." };
  }
}

export async function createPersonAction(formData: FormData): Promise<ActionResult> {
  const name = String(formData.get("name") ?? "").trim();
  const groupId = String(formData.get("groupId") ?? "").trim();

  if (!name) {
    return { error: "Add your name first." };
  }

  if (!groupId) {
    return { error: "Missing group ID." };
  }

  try {
    // Verify group exists
    const groups = await db<{ id: string }[]>`
      select id::text as id
      from public.groups
      where id = ${groupId}::uuid
      limit 1
    `;

    if (!groups[0]) {
      return { error: "Group not found." };
    }

    // Create person
    const persons = await db<{ id: string }[]>`
      insert into public.persons (name)
      values (${name})
      returning id::text as id
    `;

    const person = persons[0];

    if (!person) {
      return { error: "Unable to create person." };
    }

    // Add person to group
    await db`
      insert into public.group_members (person_id, group_id)
      values (${person.id}::uuid, ${groupId}::uuid)
    `;

    revalidatePath(`/group/${groupId}`);
    return { success: "Added to group.", data: { personId: person.id } };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unable to add person." };
  }
}

export async function addHabitAction(formData: FormData): Promise<ActionResult> {
  const groupId = String(formData.get("groupId") ?? "").trim();
  const personId = String(formData.get("personId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();

  if (!groupId || !personId || !name) {
    return { error: "Missing required fields." };
  }

  try {
    // Verify person is member of group
    const memberships = await db<{ groupId: string }[]>`
      select group_id::text as "groupId"
      from public.group_members
      where person_id = ${personId}::uuid
        and group_id = ${groupId}::uuid
      limit 1
    `;

    if (!memberships[0]) {
      return { error: "Person is not a member of this group." };
    }

    await db`
      insert into public.habits (group_id, person_id, name)
      values (${groupId}::uuid, ${personId}::uuid, ${name})
    `;

    revalidatePath(`/group/${groupId}`);
    return { success: "Habit added." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unable to add habit." };
  }
}

export async function toggleHabitAction(formData: FormData): Promise<ActionResult> {
  const habitId = String(formData.get("habitId") ?? "").trim();
  const groupId = String(formData.get("groupId") ?? "").trim();
  const completed = String(formData.get("completed") ?? "") === "true";
  const today = String(formData.get("date") ?? "").trim() || getTodayDate();

  if (!habitId) {
    return { error: "Missing habit." };
  }

  if (!groupId) {
    return { error: "Missing group ID." };
  }

  try {
    // Verify habit exists (no ownership check - anyone in group can toggle)
    const habits = await db<{ id: string }[]>`
      select h.id::text as id
      from public.habits h
      where h.id = ${habitId}::uuid
        and h.group_id = ${groupId}::uuid
      limit 1
    `;

    if (!habits[0]) {
      return { error: "Habit not found." };
    }

    await db`
      insert into public.habit_logs (habit_id, date, completed)
      values (${habitId}::uuid, ${today}::date, ${completed})
      on conflict (habit_id, date)
      do update set completed = excluded.completed
    `;

    revalidatePath(`/group/${groupId}`);
    return { success: "Saved." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unable to save habit." };
  }
}

export async function deleteHabitAction(formData: FormData): Promise<ActionResult> {
  const habitId = String(formData.get("habitId") ?? "").trim();
  const groupId = String(formData.get("groupId") ?? "").trim();

  if (!habitId || !groupId) {
    return { error: "Missing required fields." };
  }

  try {
    // Verify habit exists in the group
    const habits = await db<{ id: string }[]>`
      select h.id::text as id
      from public.habits h
      where h.id = ${habitId}::uuid
        and h.group_id = ${groupId}::uuid
      limit 1
    `;

    if (!habits[0]) {
      return { error: "Habit not found." };
    }

    // Delete habit logs first
    await db`
      delete from public.habit_logs
      where habit_id = ${habitId}::uuid
    `;

    // Delete habit
    await db`
      delete from public.habits
      where id = ${habitId}::uuid
    `;

    revalidatePath(`/group/${groupId}`);
    return { success: "Habit deleted." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unable to delete habit." };
  }
}

export async function editHabitAction(formData: FormData): Promise<ActionResult> {
  const habitId = String(formData.get("habitId") ?? "").trim();
  const groupId = String(formData.get("groupId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();

  if (!habitId || !groupId || !name) {
    return { error: "Missing required fields." };
  }

  try {
    // Verify habit exists in the group
    const habits = await db<{ id: string }[]>`
      select h.id::text as id
      from public.habits h
      where h.id = ${habitId}::uuid
        and h.group_id = ${groupId}::uuid
      limit 1
    `;

    if (!habits[0]) {
      return { error: "Habit not found." };
    }

    // Update habit name
    await db`
      update public.habits
      set name = ${name}
      where id = ${habitId}::uuid
    `;

    revalidatePath(`/group/${groupId}`);
    return { success: "Habit updated." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unable to update habit." };
  }
}
