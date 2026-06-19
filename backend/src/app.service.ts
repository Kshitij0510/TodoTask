import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnApplicationShutdown,
} from '@nestjs/common';
import Database from 'better-sqlite3';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

export type Todo = {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
};

type TodoRow = {
  id: number;
  title: string;
  done: 0 | 1;
  created_at: string;
};

type UpdateTodoInput = {
  title?: string;
  done?: boolean;
};

@Injectable()
export class AppService implements OnApplicationShutdown {
  private readonly db: Database.Database;

  constructor() {
    const dbPath = resolve(process.env.TODO_DB_PATH ?? 'todos.db');
    mkdirSync(dirname(dbPath), { recursive: true });
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db
      .prepare(
        `CREATE TABLE IF NOT EXISTS todos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          done INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`,
      )
      .run();
  }

  getTodos(): Todo[] {
    const rows = this.db
      .prepare('SELECT id, title, done, created_at FROM todos ORDER BY id DESC')
      .all() as TodoRow[];

    return rows.map((row) => this.toTodo(row));
  }

  addTodo(title: string): Todo {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      throw new BadRequestException('Todo title is required.');
    }

    const result = this.db
      .prepare('INSERT INTO todos (title) VALUES (?)')
      .run(trimmedTitle);

    return this.getTodo(Number(result.lastInsertRowid));
  }

  updateTodo(id: number, input: UpdateTodoInput): Todo {
    const existing = this.getTodo(id);
    const title = input.title === undefined ? existing.title : input.title.trim();
    const done = input.done === undefined ? existing.done : input.done;

    if (!title) {
      throw new BadRequestException('Todo title is required.');
    }

    this.db
      .prepare('UPDATE todos SET title = ?, done = ? WHERE id = ?')
      .run(title, done ? 1 : 0, id);

    return this.getTodo(id);
  }

  toggleTodo(id: number): Todo {
    const existing = this.getTodo(id);

    this.db
      .prepare('UPDATE todos SET done = ? WHERE id = ?')
      .run(existing.done ? 0 : 1, id);

    return this.getTodo(id);
  }

  deleteTodo(id: number): void {
    const result = this.db.prepare('DELETE FROM todos WHERE id = ?').run(id);

    if (result.changes === 0) {
      throw new NotFoundException('Todo not found.');
    }
  }

  onApplicationShutdown(): void {
    this.db.close();
  }

  private getTodo(id: number): Todo {
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestException('Invalid todo id.');
    }

    const row = this.db
      .prepare('SELECT id, title, done, created_at FROM todos WHERE id = ?')
      .get(id) as TodoRow | undefined;

    if (!row) {
      throw new NotFoundException('Todo not found.');
    }

    return this.toTodo(row);
  }

  private toTodo(row: TodoRow): Todo {
    return {
      id: row.id,
      title: row.title,
      done: row.done === 1,
      createdAt: row.created_at,
    };
  }
}
