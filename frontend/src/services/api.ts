
import type { Task, TaskInput } from "../types/task";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

export const getBoard = () =>
  request<{ tasks: Task[] }>("/api/board");

export const createTask = (data: TaskInput) =>
  request<Task>("/api/tasks", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateTask = (
  id: string,
  data: Partial<Task>
) =>
  request<Task>(`/api/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteTask = (id: string) =>
  request<{ message: string }>(`/api/tasks/${id}`, {
    method: "DELETE",
  });
