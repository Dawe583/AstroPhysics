export type ProjectStatus = "planned" | "active" | "completed" | "paused";
export type WeekStatus = "todo" | "in-progress" | "done";
export type Priority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "doing" | "done";

export interface Week {
  id: number;
  number: string; // "01"
  title: string;
  topic: string;
  goal: string;
  status: WeekStatus;
}

export interface Project {
  id: string;
  number: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: Priority;
  progress: number; // 0-100
  tags: string[];
  links: { label: string; href: string }[];
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string; // ISO
  tags: string[];
  pinned: boolean;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
  priority: Priority;
  weekId?: number;
  due?: string;
  /** Kanban sloupec. Volitelne pro zpetnou kompatibilitu — odvozuje se z done. */
  status?: TaskStatus;
  /** Vazba na projekt (id z Project). */
  projectId?: string;
}

export interface Resource {
  id: string;
  title: string;
  kind: "paper" | "book" | "course" | "dataset" | "tool" | "link";
  url?: string;
  note?: string;
}

export interface RoadmapStage {
  id: string;
  title: string;
  period: string;
  topics: string[];
  done: boolean;
}

/** Mesicni cil (rozsireni roadmapy). */
export interface MonthlyGoal {
  id: string;
  title: string;
  month: string; // "2026-09"
  target: number; // cilova hodnota (napr. 12 pomodor)
  progress: number; // aktualni hodnota
  done: boolean;
}

/** Zvyk s dennim check-inem. days: mapa "yyyy-MM-dd" -> true */
export interface Habit {
  id: string;
  title: string;
  days: Record<string, boolean>;
  createdAt: string; // ISO date
}

/** Normalizace kanban statusu z done pri starsich datech. */
export function taskKanban(t: Task): TaskStatus {
  if (t.status) return t.status;
  return t.done ? "done" : "todo";
}
