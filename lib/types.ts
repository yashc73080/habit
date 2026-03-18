export type HabitView = {
  id: string;
  name: string;
  completedToday: boolean;
  streak: number;
  logId: string | null;
};

export type PersonSectionView = {
  id: string;
  name: string;
  habits: HabitView[];
  completionPercentage: number;
  completedCount: number;
  totalCount: number;
  missedCount: number;
  allDone: boolean;
};

export type GroupViewModel = {
  groupId: string;
  groupName: string;
  today: string;
  persons: PersonSectionView[];
  incompletePersons: string[];
};
