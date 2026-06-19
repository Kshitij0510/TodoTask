import { app } from 'electron';
import path from 'node:path';

export const getFrontendPath = () => path.join(app.getAppPath(), 'frontend-out');

export const getBackendEntryPath = () => {
  const backendEntryPath = path.join(app.getAppPath(), 'backend-dist', 'main.js');

  return app.isPackaged
    ? backendEntryPath.replace('app.asar', 'app.asar.unpacked')
    : backendEntryPath;
};

export const getBackendNodePath = () => path.join(app.getAppPath(), 'node_modules');

export const getTodoDatabasePath = () => path.join(app.getPath('userData'), 'todos.db');
