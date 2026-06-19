import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('todoApi', {
  getTodos: () => ipcRenderer.invoke('todos:getTodos'),
  addTodo: (title: string) => ipcRenderer.invoke('todos:addTodo', title),
  updateTodo: (id: number, title: string) =>
    ipcRenderer.invoke('todos:updateTodo', id, title),
  toggleTodo: (id: number) => ipcRenderer.invoke('todos:toggleTodo', id),
  deleteTodo: (id: number) => ipcRenderer.invoke('todos:deleteTodo', id),
});
