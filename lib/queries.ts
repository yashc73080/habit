import { db } from "@/lib/db";
import type { GroupViewModel, PersonSectionView } from "@/lib/types";
import { getTodayDate, shiftDate } from "@/lib/utils";

type DashboardRow = {
  memberPersonId: string;
  memberName: string;
  habitId: string | null;
  habitName: string | null;
  completed: boolean | null;
};

type StreakRow = {
  habitId: string;
  date: string;
};

type ProgressDataPoint = {
  date: string;
  percentage: number;
};

export type ProgressData = {
  personId: string;
  personName: string;
  dataPoints: ProgressDataPoint[];
};

export type ProgressViewModel = {
  groupId: string;
  groupName: string;
  progressLines: ProgressData[];
  dates: string[];
};

function calculateStreak(
  habitId: string,
  logMap: Map<string, Set<string>>,
  today: string
) {
  const completedDates = logMap.get(habitId);

  if (!completedDates) {
    return 0;
  }

  let streak = 0;
  let cursor = today;

  while (completedDates.has(cursor)) {
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }

  return streak;
}

async function getDashboardRows(groupId: string, today: string) {
  return db<DashboardRow[]>`
    select
      p.id::text as "memberPersonId",
      p.name as "memberName",
      h.id::text as "habitId",
      h.name as "habitName",
      hl.completed as "completed"
    from public.group_members gm
    join public.persons p on p.id = gm.person_id
    left join public.habits h
      on h.group_id = gm.group_id
     and h.person_id = gm.person_id
    left join public.habit_logs hl
      on hl.habit_id = h.id
     and hl.date = ${today}::date
    where gm.group_id = ${groupId}::uuid
    order by p.name asc, h.name asc nulls last
  `;
}

async function getStreakRows(groupId: string, today: string) {
  return db<StreakRow[]>`
    select
      hl.habit_id::text as "habitId",
      hl.date::text as "date"
    from public.habit_logs hl
    join public.habits h on h.id = hl.habit_id
    where h.group_id = ${groupId}::uuid
      and hl.completed = true
      and hl.date >= ${shiftDate(today, -60)}::date
  `;
}

export async function getGroupData(
  groupId: string
): Promise<GroupViewModel | null> {
  // Verify group exists
  const groupRows = await db<{ id: string; name: string }[]>`
    select id::text, name
    from public.groups
    where id = ${groupId}::uuid
    limit 1
  `;

  const group = groupRows[0];

  if (!group) {
    return null;
  }

  const today = getTodayDate();
  const [snapshotRows, streakRows] = await Promise.all([
    getDashboardRows(groupId, today),
    getStreakRows(groupId, today)
  ]);

  const streakMap = new Map<string, Set<string>>();

  for (const row of streakRows) {
    const dates = streakMap.get(row.habitId) ?? new Set<string>();
    dates.add(row.date);
    streakMap.set(row.habitId, dates);
  }

  const personMap = new Map<string, PersonSectionView>();

  for (const row of snapshotRows) {
    if (!personMap.has(row.memberPersonId)) {
      personMap.set(row.memberPersonId, {
        id: row.memberPersonId,
        name: row.memberName,
        habits: [],
        completionPercentage: 0,
        completedCount: 0,
        totalCount: 0,
        missedCount: 0,
        allDone: false
      });
    }

    if (row.habitId && row.habitName) {
      personMap.get(row.memberPersonId)?.habits.push({
        id: row.habitId,
        name: row.habitName,
        completedToday: Boolean(row.completed),
        streak: calculateStreak(row.habitId, streakMap, today),
        logId: null
      });
    }
  }

  const persons = Array.from(personMap.values()).map((member) => {
    const totalCount = member.habits.length;
    const completedCount = member.habits.filter((habit) => habit.completedToday).length;
    const completionPercentage =
      totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
    const missedCount = Math.max(totalCount - completedCount, 0);

    return {
      ...member,
      completionPercentage,
      completedCount,
      totalCount,
      missedCount,
      allDone: totalCount > 0 && completedCount === totalCount
    };
  });

  persons.sort((a, b) => {
    if (b.completionPercentage !== a.completionPercentage) {
      return b.completionPercentage - a.completionPercentage;
    }

    return a.name.localeCompare(b.name);
  });

  return {
    groupId: group.id,
    groupName: group.name,
    today,
    persons,
    incompletePersons: persons.filter((member) => member.missedCount > 0).map((member) => member.name)
  };
}

export async function getProgressData(
  groupId: string,
  days: number = 30
): Promise<ProgressViewModel | null> {
  // Verify group exists
  const groupRows = await db<{ id: string; name: string }[]>`
    select id::text, name
    from public.groups
    where id = ${groupId}::uuid
    limit 1
  `;

  const group = groupRows[0];

  if (!group) {
    return null;
  }

  const today = getTodayDate();
  const startDate = shiftDate(today, -days + 1);

  // Get all members
  const members = await db<{ id: string; name: string }[]>`
    select p.id::text as id, p.name as name
    from public.group_members gm
    join public.persons p on p.id = gm.person_id
    where gm.group_id = ${groupId}::uuid
    order by p.name asc
  `;

  // Get all habit logs and habits for the date range
  type HistoricalRow = {
    personId: string;
    date: string;
    habitId: string;
    completed: boolean;
  };

  const logs = await db<HistoricalRow[]>`
    select
      h.person_id::text as "personId",
      hl.date::text as "date",
      h.id::text as "habitId",
      hl.completed
    from public.habit_logs hl
    join public.habits h on h.id = hl.habit_id
    where h.group_id = ${groupId}::uuid
      and hl.date >= ${startDate}::date
      and hl.date <= ${today}::date
    order by hl.date asc
  `;

  // Get all habits per person (to know total count per day)
  type HabitsByPerson = {
    personId: string;
    habitId: string;
  };

  const habitsPerPerson = await db<HabitsByPerson[]>`
    select
      h.person_id::text as "personId",
      h.id::text as "habitId"
    from public.habits h
    where h.group_id = ${groupId}::uuid
  `;

  // Build map of person -> habitIds
  const personHabitsMap = new Map<string, Set<string>>();
  for (const row of habitsPerPerson) {
    if (!personHabitsMap.has(row.personId)) {
      personHabitsMap.set(row.personId, new Set());
    }
    personHabitsMap.get(row.personId)?.add(row.habitId);
  }

  // Build map for quick lookup: personId -> date -> Set<completedHabitIds>
  const completionMap = new Map<string, Map<string, Set<string>>>();
  for (const log of logs) {
    if (!log.completed) continue;

    if (!completionMap.has(log.personId)) {
      completionMap.set(log.personId, new Map());
    }
    const personMap = completionMap.get(log.personId)!;
    if (!personMap.has(log.date)) {
      personMap.set(log.date, new Set());
    }
    personMap.get(log.date)?.add(log.habitId);
  }

  // Generate date array
  const dates: string[] = [];
  for (let i = 0; i < days; i++) {
    dates.push(shiftDate(today, -days + 1 + i));
  }

  // Build progress lines for each person
  const progressLines: ProgressData[] = members.map((member) => {
    const totalHabits = personHabitsMap.get(member.id)?.size ?? 0;
    const dataPoints: ProgressDataPoint[] = dates.map((date) => {
      if (totalHabits === 0) {
        return { date, percentage: 0 };
      }

      const completedHabits = completionMap.get(member.id)?.get(date)?.size ?? 0;
      const percentage = Math.round((completedHabits / totalHabits) * 100);
      return { date, percentage };
    });

    return {
      personId: member.id,
      personName: member.name,
      dataPoints
    };
  });

  return {
    groupId: group.id,
    groupName: group.name,
    progressLines,
    dates
  };
}
