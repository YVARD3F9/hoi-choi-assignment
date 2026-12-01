
import type { Task } from "../types/task";

export interface BoardEvent {
  type: "task:created" | "task:updated" | "task:deleted";
  task?: Task;
  id?: string;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function connectToEvents(
  callback: (event: BoardEvent) => void
) {
  const source = new EventSource(`${API_URL}/api/events`);

  source.addEventListener("task:created", (event) => {
    callback(JSON.parse((event as MessageEvent).data));
  });

  source.addEventListener("task:updated", (event) => {
    callback(JSON.parse((event as MessageEvent).data));
  });

  source.addEventListener("task:deleted", (event) => {
    callback(JSON.parse((event as MessageEvent).data));
  });

  return () => source.close();
}
