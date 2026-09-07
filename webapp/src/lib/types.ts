export type ProjectStatus = "planned" | "active" | "completed" | "paused";
export type WeekStatus = "todo" | "in-progress" | "done";
export type Priority = "low" | "medium" | "high";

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
