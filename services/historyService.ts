import type { VideoContent, HistorySession } from '../types';

const HISTORY_KEY = 'youtubeShortsHistory';

export function getHistory(): HistorySession[] {
  try {
    const storedHistory = localStorage.getItem(HISTORY_KEY);
    return storedHistory ? JSON.parse(storedHistory) : [];
  } catch (error) {
    console.error("Failed to load history from localStorage", error);
    // In case of parsing error, clear the corrupted data
    localStorage.removeItem(HISTORY_KEY);
    return [];
  }
}

export function saveSession(newContent: VideoContent[]): HistorySession[] {
  if (!newContent || newContent.length === 0) return getHistory();
  
  // Create a version of the content without the large thumbnail data for storage.
  const contentForStorage = newContent.map(item => ({
    ...item,
    thumbnailUrl: '', // Exclude the base64 string from history to avoid quota issues
  }));

  const newSession: HistorySession = {
    id: new Date().toISOString(),
    content: contentForStorage,
  };

  const history = getHistory();
  // Add to the beginning of the array and limit history size to prevent excessive storage usage
  const updatedHistory = [newSession, ...history].slice(0, 50); 
  
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error("Failed to save session to localStorage", error);
  }
  
  return updatedHistory;
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error("Failed to clear history from localStorage", error);
  }
}
