import { app } from 'electron';
import path from 'node:path';

export const getFrontendPath = () =>
  app.isPackaged
    ? path.join(process.resourcesPath, 'frontend-out')
    : path.join(app.getAppPath(), 'frontend-out');

export const getBackendEntryPath = () => {
  const backendEntryPath = app.isPackaged
    ? path.join(process.resourcesPath, 'backend-dist', 'main.js')
    : path.join(app.getAppPath(), 'backend-dist', 'main.js');

  return app.isPackaged
    ? backendEntryPath
    : backendEntryPath;
};

export const getBackendNodePath = () => path.join(app.getAppPath(), 'node_modules');

export const getTodoDatabasePath = () => path.join(app.getPath('userData'), 'todos.db');
