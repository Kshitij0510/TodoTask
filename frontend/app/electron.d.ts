type TodoApi = {
  getTodos: () => Promise<import("./lib/todoApi").Todo[]>;
  addTodo: (title: string) => Promise<import("./lib/todoApi").Todo>;
  updateTodo: (id: number, title: string) => Promise<import("./lib/todoApi").Todo>;
  toggleTodo: (id: number) => Promise<import("./lib/todoApi").Todo>;
  deleteTodo: (id: number) => Promise<{ ok: true }>;
};

interface Window {
  todoApi?: TodoApi;
}
