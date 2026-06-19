import { utilityProcess } from 'electron';
import type { UtilityProcess } from 'electron';
import {
  getBackendEntryPath,
  getBackendNodePath,
  getTodoDatabasePath,
} from './app-paths';

const BACKEND_PORT = 38765;
const BACKEND_ORIGIN = `http://127.0.0.1:${BACKEND_PORT}`;
const STARTUP_ATTEMPTS = 60;
const STARTUP_RETRY_MS = 250;

let backendProcess: UtilityProcess | undefined;
let startupPromise: Promise<void> | undefined;

export const getBackendOrigin = () => BACKEND_ORIGIN;

export const ensureBackendStarted = async () => {
  if (!startupPromise) {
    startupPromise = startBackend();
  }

  await startupPromise;
};

export const startBackend = async () => {
  if (backendProcess) {
    await waitForBackend();
    return;
  }

  backendProcess = utilityProcess.fork(getBackendEntryPath(), [], {
    env: {
      ...process.env,
      NODE_PATH: getBackendNodePath(),
      PORT: String(BACKEND_PORT),
      TODO_DB_PATH: getTodoDatabasePath(),
    },
  });

  backendProcess.once('exit', () => {
    backendProcess = undefined;
    startupPromise = undefined;
  });

  await waitForBackend();
};

export const stopBackend = () => {
  backendProcess?.kill();
  backendProcess = undefined;
  startupPromise = undefined;
};

const waitForBackend = async () => {
  for (let attempt = 0; attempt < STARTUP_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(`${BACKEND_ORIGIN}/health`);

      if (response.ok) {
        return;
      }
    } catch {
      await delay(STARTUP_RETRY_MS);
    }
  }

  throw new Error('NestJS backend did not start in time.');
};

const delay = (durationMs: number) =>
  new Promise((resolve) => setTimeout(resolve, durationMs));
