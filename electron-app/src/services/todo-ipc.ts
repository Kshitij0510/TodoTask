import { ipcMain } from 'electron';
import { ensureBackendStarted, getBackendOrigin } from './backend-process';

export const registerTodoIpc = () => {
  ipcMain.handle('todos:getTodos', () => requestBackend('/todos'));
  ipcMain.handle('todos:addTodo', (_event, title: string) =>
    requestBackend('/todos', {
      method: 'POST',
      body: JSON.stringify({ title }),
    }),
  );
  ipcMain.handle('todos:updateTodo', (_event, id: number, title: string) =>
    requestBackend(`/todos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ title }),
    }),
  );
  ipcMain.handle('todos:toggleTodo', (_event, id: number) =>
    requestBackend(`/todos/${id}/toggle`, {
      method: 'PATCH',
    }),
  );
  ipcMain.handle('todos:deleteTodo', (_event, id: number) =>
    requestBackend(`/todos/${id}`, {
      method: 'DELETE',
    }),
  );
};

const requestBackend = async <T>(
  route: string,
  options: RequestInit = {},
): Promise<T> => {
  await ensureBackendStarted();

  const response = await fetch(`${getBackendOrigin()}${route}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Backend request failed: ${response.status}`);
  }

  return (await response.json()) as T;
};
