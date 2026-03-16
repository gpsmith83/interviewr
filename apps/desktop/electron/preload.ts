import { contextBridge, ipcRenderer } from 'electron';

export type PingResult = { ok: true };

contextBridge.exposeInMainWorld('interviewr', {
  ping: (): Promise<PingResult> => ipcRenderer.invoke('app:ping'),
});
