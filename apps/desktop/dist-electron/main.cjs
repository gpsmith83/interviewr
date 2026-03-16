"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path = require("node:path");
let mainWindow = null;
const isDev = !electron_1.app.isPackaged;
function createWindow() {
    mainWindow = new electron_1.BrowserWindow({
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
        if (allowed && url.startsWith(allowed))
            return;
        e.preventDefault();
    });
    const rendererUrl = process.env.RENDERER_URL;
    if (isDev) {
        if (!rendererUrl)
            throw new Error('Missing RENDERER_URL in dev mode.');
        mainWindow.loadURL(rendererUrl);
        mainWindow.webContents.openDevTools({ mode: 'detach' });
    }
    else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
}
electron_1.app.whenReady().then(() => {
    // Example IPC: ping (keep surface area tiny)
    electron_1.ipcMain.handle('app:ping', async () => ({ ok: true }));
    createWindow();
    electron_1.app.on('activate', () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0)
            createWindow();
    });
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin')
        electron_1.app.quit();
});
//# sourceMappingURL=main.js.map