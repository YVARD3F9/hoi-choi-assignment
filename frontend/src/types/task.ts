
export type TaskPriority = "low" | "medium" | "high";

export type TaskStatus =
  | "Backlog"
  | "Todo"
  | "In Progress"
  | "Done";

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  assignee: string;
  status: TaskStatus;
  position: number;
  updatedAt: string;
}

export const BOARD_COLUMNS: TaskStatus[] = [
  "Backlog",
  "Todo",
  "In Progress",
  "Done",
];

export interface TaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
  assignee: string;
  status: TaskStatus;
}
