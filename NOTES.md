Electron learning notes

The main process is the desktop app controller: it owns app lifecycle, BrowserWindow creation, native OS access, and privileged Node/Electron APIs.
The renderer process is the UI running inside Chromium; in this app that is the exported Next.js interface.
Each BrowserWindow gets its own renderer, so a UI crash should not take the whole app down like a single-process desktop app might.
The renderer should behave like a web page, not like a Node script.
That means the Next.js UI should not directly read files, open SQLite, or import backend/database code.
Direct file or database access from renderer would make any UI bug or injected script much more dangerous.
Instead, the renderer calls a tiny API exposed by preload through contextBridge.
The preload script can use ipcRenderer, but it only exposes safe methods such as getTodos, addTodo, toggleTodo, and deleteTodo.
IPC channels are the narrow message lanes between renderer and main; main then talks to the local NestJS backend over HTTP.
NestJS owns todo validation and SQLite persistence, so business/data logic stays out of Electron main.
contextIsolation keeps preload's privileged JavaScript world separate from the web page's JavaScript world.
Electron recommends keeping contextIsolation true because it prevents the UI from reaching raw Node/Electron power accidentally.
Electron Forge packages the app and makers turn that package into OS-specific installers; here the Windows target is NSIS.
Next.js needs output: 'export' because the installed Electron app serves static HTML/CSS/JS, not a live Next server.
Without static export, features requiring a Next Node server would break inside the standalone installer.
