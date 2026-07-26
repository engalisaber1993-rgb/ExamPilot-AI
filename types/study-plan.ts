/** Study planner and scheduling types. */

export type StudyPlanItem = {
  id: string;
  title: string;
  topic: string;
  duration: number;
  scheduledAt: string;
  completed: boolean;
};
