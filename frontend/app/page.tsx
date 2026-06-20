"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { getTodoApi, type Todo } from "./lib/todoApi";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadTodos = async () => {
    setError("");
    setLoading(true);

    try {
      setTodos(await getTodoApi().getTodos());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load todos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    getTodoApi()
      .getTodos()
      .then((items) => {
        if (isMounted) {
          setTodos(items);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Could not load todos.");
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const addTodo = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    try {
      await getTodoApi().addTodo(title);
      setTitle("");
      await loadTodos();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add todo.");
    }
  };

  const saveTodo = async (id: number) => {
    if (!editingTitle.trim()) {
      return;
    }

    try {
      await getTodoApi().updateTodo(id, editingTitle);
      setEditingId(null);
      setEditingTitle("");
      await loadTodos();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save todo.");
    }
  };

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
  };

  const completedCount = todos.filter((todo) => todo.done).length;
  const activeCount = todos.length - completedCount;
  const progress = todos.length === 0 ? 0 : Math.round((completedCount / todos.length) * 100);

  return (
    <main className="min-h-screen px-6 py-8 font-sans text-stone-950">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="overflow-hidden rounded-[2.25rem] border border-orange-200/70 bg-white/70 p-6 shadow-[0_24px_70px_rgba(120,53,15,0.14)] backdrop-blur-xl md:p-8">
          <nav className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-orange-400 to-orange-700 text-xl font-black text-white shadow-lg shadow-orange-700/20">
                T
              </div>
              <div>
                <p className="text-sm font-black uppercase tracking-[0.24em] text-orange-600">
                  Todo Desktop
                </p>
                <p className="text-sm font-medium text-stone-500">
                  Electron + Next.js + NestJS
                </p>
              </div>
            </div>
            <Link
              className="rounded-full bg-stone-950 px-5 py-3 text-sm font-bold text-orange-50 shadow-lg shadow-stone-900/15 hover:bg-stone-800"
              href="/weather/"
            >
              Weather
            </Link>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <div>
              <p className="mb-3 text-sm font-black uppercase tracking-[0.28em] text-orange-600">
                Focus workspace
              </p>
              <h1 className="max-w-3xl text-5xl font-black leading-[0.92] tracking-[-0.06em] text-stone-900 md:text-7xl">
                Plan your day with warm clarity.
              </h1>
              <p className="mt-5 max-w-2xl text-base font-medium leading-7 text-stone-600 md:text-lg">
                A clean local-first todo board with NestJS-owned data, SQLite persistence,
                and a secure Electron bridge.
              </p>
            </div>

            <div className="rounded-[1.75rem] border border-orange-200/80 bg-orange-50/70 p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-bold text-stone-600">Completion</p>
                <p className="text-3xl font-black tracking-[-0.04em] text-orange-700">
                  {progress}%
                </p>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-orange-200/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-stone-800"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            { label: "Total tasks", value: todos.length },
            { label: "Active", value: activeCount },
            { label: "Completed", value: completedCount },
          ].map((stat) => (
            <article
              className="rounded-[1.75rem] border border-orange-200/70 bg-white/65 p-5 shadow-[0_16px_40px_rgba(120,53,15,0.10)] backdrop-blur-xl"
              key={stat.label}
            >
              <p className="text-sm font-bold text-stone-500">{stat.label}</p>
              <p className="mt-2 text-4xl font-black tracking-[-0.05em] text-stone-900">
                {stat.value}
              </p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <form
            className="rounded-[2rem] border border-orange-200/70 bg-white/75 p-5 shadow-[0_24px_70px_rgba(120,53,15,0.12)] backdrop-blur-xl"
            onSubmit={addTodo}
          >
            <p className="text-sm font-black uppercase tracking-[0.22em] text-orange-600">
              New task
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-stone-900">
              Capture the next move
            </h2>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input
                className="min-w-0 flex-1 rounded-2xl border border-orange-200 bg-white/85 px-4 py-4 text-sm font-semibold text-stone-900 outline-none placeholder:font-medium placeholder:text-stone-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15"
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Write a task..."
                value={title}
              />
              <button
                className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 px-6 py-4 text-sm font-black text-white shadow-lg shadow-orange-700/25"
                type="submit"
              >
                Add Task
              </button>
            </div>
            {error ? (
              <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </p>
            ) : null}
          </form>

          <section className="rounded-[2rem] border border-orange-200/70 bg-white/75 p-5 shadow-[0_24px_70px_rgba(120,53,15,0.12)] backdrop-blur-xl">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.22em] text-orange-600">
                  Task list
                </p>
                <h2 className="mt-1 text-2xl font-black tracking-[-0.04em] text-stone-900">
                  Today&apos;s priorities
                </h2>
              </div>
              <button
                className="rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-black text-stone-800 hover:bg-orange-100"
                onClick={loadTodos}
                type="button"
              >
                Refresh
              </button>
            </div>

            {loading ? (
              <p className="rounded-2xl border border-orange-100 bg-orange-50/60 p-5 text-sm font-semibold text-stone-500">
                Loading your tasks...
              </p>
            ) : null}

            {!loading && todos.length === 0 ? (
              <div className="rounded-[1.5rem] border border-dashed border-orange-300 bg-orange-50/60 p-8 text-center">
                <p className="text-lg font-black text-stone-900">No tasks yet</p>
                <p className="mt-2 text-sm font-medium text-stone-500">
                  Add your first task and give the day a spine.
                </p>
              </div>
            ) : null}

            <ul className="flex flex-col gap-3">
              {todos.map((todo) => (
                <li
                  className="group flex flex-col gap-3 rounded-[1.35rem] border border-orange-100 bg-white/80 p-4 shadow-sm hover:border-orange-200 hover:shadow-md sm:flex-row sm:items-center"
                  key={todo.id}
                >
                  <input
                    checked={todo.done}
                    className="h-5 w-5 accent-orange-600"
                    onChange={async () => {
                      try {
                        await getTodoApi().toggleTodo(todo.id);
                        await loadTodos();
                      } catch (err) {
                        setError(err instanceof Error ? err.message : "Could not update todo.");
                      }
                    }}
                    type="checkbox"
                  />

                  {editingId === todo.id ? (
                    <input
                      className="min-w-0 flex-1 rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15"
                      onChange={(event) => setEditingTitle(event.target.value)}
                      value={editingTitle}
                    />
                  ) : (
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm font-bold ${
                          todo.done ? "text-stone-400 line-through" : "text-stone-900"
                        }`}
                      >
                        {todo.title}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-stone-400">
                        Saved locally with SQLite
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {editingId === todo.id ? (
                      <button
                        className="rounded-full bg-stone-900 px-4 py-2 text-xs font-black text-white"
                        onClick={() => saveTodo(todo.id)}
                        type="button"
                      >
                        Save
                      </button>
                    ) : (
                      <button
                        className="rounded-full bg-orange-100 px-4 py-2 text-xs font-black text-orange-900"
                        onClick={() => startEditing(todo)}
                        type="button"
                      >
                        Edit
                      </button>
                    )}
                    <button
                      className="rounded-full bg-red-50 px-4 py-2 text-xs font-black text-red-700"
                      onClick={async () => {
                        try {
                          await getTodoApi().deleteTodo(todo.id);
                          await loadTodos();
                        } catch (err) {
                          setError(err instanceof Error ? err.message : "Could not delete todo.");
                        }
                      }}
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </section>
      </section>
    </main>
  );
}
