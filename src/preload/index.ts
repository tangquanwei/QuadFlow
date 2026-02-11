import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from '../shared/types'
import type { Task, Settings } from '../shared/types'

// 暴露安全的 API 给渲染进程
const api = {
  tasks: {
    getAll: (): Promise<Task[]> => ipcRenderer.invoke(IPC_CHANNELS.TASKS_GET_ALL),
    save: (tasks: Task[]): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.TASKS_SAVE, tasks),
    getTrashed: (): Promise<Task[]> => ipcRenderer.invoke(IPC_CHANNELS.TASKS_GET_TRASHED),
    saveTrashed: (tasks: Task[]): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.TASKS_SAVE_TRASHED, tasks)
  },
  settings: {
    get: (): Promise<Settings> => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET),
    save: (settings: Settings): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SAVE, settings)
  },
  data: {
    exportJSON: (): Promise<boolean> => ipcRenderer.invoke(IPC_CHANNELS.DATA_EXPORT),
    importJSON: (): Promise<Task[] | null> => ipcRenderer.invoke(IPC_CHANNELS.DATA_IMPORT)
  },
  window: {
    minimize: (): void => ipcRenderer.send(IPC_CHANNELS.WINDOW_MINIMIZE),
    maximize: (): void => ipcRenderer.send(IPC_CHANNELS.WINDOW_MAXIMIZE),
    close: (): void => ipcRenderer.send(IPC_CHANNELS.WINDOW_CLOSE),
    setAlwaysOnTop: (flag: boolean): void =>
      ipcRenderer.send(IPC_CHANNELS.WINDOW_SET_ALWAYS_ON_TOP, flag)
  },
  system: {
    showNotification: (title: string, body: string): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_NOTIFICATION, title, body),
    getAppVersion: (): Promise<string> => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_GET_VERSION)
  }
}

contextBridge.exposeInMainWorld('api', api)

// 导出类型供渲染进程使用
export type ElectronAPI = typeof api
