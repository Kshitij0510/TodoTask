import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import { startBackend, stopBackend } from './services/backend-process';
import { registerStaticProtocol } from './services/static-protocol';
import { registerTodoIpc } from './services/todo-ipc';

let mainWindow: BrowserWindow | undefined;

const createWindow = async () => {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 920,
    minHeight: 620,
    backgroundColor: '#fff8ed',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  await mainWindow.loadURL('todo://app/index.html');
};

app.whenReady().then(async () => {
  registerStaticProtocol();
  registerTodoIpc();
  await createWindow();
  startBackend().catch((error) => {
    console.error('Backend startup failed:', error);
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  stopBackend();
});
