"use client";

export type Todo = {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
};

type TodoApi = {
  getTodos: () => Promise<Todo[]>;
  addTodo: (title: string) => Promise<Todo>;
  updateTodo: (id: number, title: string) => Promise<Todo>;
  toggleTodo: (id: number) => Promise<Todo>;
  deleteTodo: (id: number) => Promise<{ ok: true }>;
};

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3001";

const requestBackend = async <T>(path: string, options: RequestInit = {}) => {
  const response = await fetch(`${BACKEND_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with ${response.status}`);
  }

  return (await response.json()) as T;
};

const httpTodoApi: TodoApi = {
  getTodos: () => requestBackend<Todo[]>("/todos"),
  addTodo: (title) =>
    requestBackend<Todo>("/todos", {
      method: "POST",
      body: JSON.stringify({ title }),
    }),
  updateTodo: (id, title) =>
    requestBackend<Todo>(`/todos/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ title }),
    }),
  toggleTodo: (id) =>
    requestBackend<Todo>(`/todos/${id}/toggle`, {
      method: "PATCH",
    }),
  deleteTodo: (id) =>
    requestBackend<{ ok: true }>(`/todos/${id}`, {
      method: "DELETE",
    }),
};

export const getTodoApi = () => {
  if (typeof window !== "undefined" && window.todoApi) {
    return window.todoApi;
  }

  return httpTodoApi;
};
