import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'node:path';

let mainWindow: BrowserWindow | null = null;

const isDev = !app.isPackaged;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
  preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  // Basic hardening
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (e, url) => {
    // Allow the initial app URL, deny everything else.
    const allowed = process.env.RENDERER_URL;
    if (allowed && url.startsWith(allowed)) return;
    e.preventDefault();
  });

  const rendererUrl = process.env.RENDERER_URL;
  if (isDev) {
    if (!rendererUrl) throw new Error('Missing RENDERER_URL in dev mode.');
    mainWindow.loadURL(rendererUrl);
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  // Example IPC: ping (keep surface area tiny)
  ipcMain.handle('app:ping', async () => ({ ok: true }));

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
