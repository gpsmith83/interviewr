"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('interviewr', {
    ping: () => electron_1.ipcRenderer.invoke('app:ping'),
});
//# sourceMappingURL=preload.js.map