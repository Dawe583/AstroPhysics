export type LibraryStatus = "to-read" | "reading" | "done";
export type LibraryKind = "paper" | "book";

export interface DiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mood: number; // 1-5
  focus: number; // 1-5
  text: string;
  taskIds: string[];
  weekIds: number[];
}

export interface LibraryItem {
  id: string;
  title: string;
  authors: string;
  year: string;
  kind: LibraryKind;
  doi?: string;
  arxiv?: string;
  url?: string;
  contested?: boolean;
  status: LibraryStatus;
  rating: number; // 0-5
  note?: string;
}

export type ObsResult = "úspěch" | "částečně" | "neúspěch";

export interface Observation {
  id: string;
  date: string; // YYYY-MM-DD
  object: string;
  telescope: string;
  conditions: string;
  result: ObsResult;
  note?: string;
}
