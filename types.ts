export interface VideoContent {
  id: string;
  topic: string;
  script: string;
  hashtags: string[];
  thumbnailUrl: string;
  description: string;
}

export interface HistorySession {
    id: string; // ISO date string
    content: VideoContent[];
}