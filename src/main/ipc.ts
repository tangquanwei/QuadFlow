import { ipcMain, dialog, Notification, BrowserWindow } from 'electron'
import { IPC_CHANNELS } from '../shared/types'
import {
  getTasks,
  saveTasks,
  getTrashedTasks,
  saveTrashedTasks,
  getSettings,
  saveSettings,
  exportData,
  importData
} from './store'
import { app } from 'electron'

export function setupIpcHandlers(): void {
  // ── 任务 ──

  ipcMain.handle(IPC_CHANNELS.TASKS_GET_ALL, () => {
    return getTasks()
  })

  ipcMain.handle(IPC_CHANNELS.TASKS_SAVE, (_, tasks) => {
    saveTasks(tasks)
  })

  ipcMain.handle(IPC_CHANNELS.TASKS_GET_TRASHED, () => {
    return getTrashedTasks()
  })

  ipcMain.handle(IPC_CHANNELS.TASKS_SAVE_TRASHED, (_, tasks) => {
    saveTrashedTasks(tasks)
  })

  // ── 设置 ──

  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, () => {
    return getSettings()
  })

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SAVE, (_, settings) => {
    saveSettings(settings)
  })

  // ── 数据导出 ──

  ipcMain.handle(IPC_CHANNELS.DATA_EXPORT, async () => {
    const { filePath } = await dialog.showSaveDialog({
      title: '导出数据',
      defaultPath: `QuadFlow_Export_${new Date().toISOString().split('T')[0]}.json`,
      filters: [{ name: 'JSON Files', extensions: ['json'] }]
    })

    if (filePath) {
      exportData(filePath)
      return true
    }
    return false
  })

  // ── 数据导入 ──

  ipcMain.handle(IPC_CHANNELS.DATA_IMPORT, async () => {
    const { filePaths } = await dialog.showOpenDialog({
      title: '导入数据',
      filters: [{ name: 'JSON Files', extensions: ['json'] }],
      properties: ['openFile']
    })

    if (filePaths.length > 0) {
      return importData(filePaths[0])
    }
    return null
  })

  // ── 窗口 ──

  ipcMain.on(IPC_CHANNELS.WINDOW_MINIMIZE, (event) => {
    BrowserWindow.fromWebContents(event.sender)?.minimize()
  })

  ipcMain.on(IPC_CHANNELS.WINDOW_MAXIMIZE, (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (win) {
      win.isMaximized() ? win.unmaximize() : win.maximize()
    }
  })

  ipcMain.on(IPC_CHANNELS.WINDOW_CLOSE, (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const settings = getSettings()
    if (settings.window.minimizeToTray) {
      win?.hide()
    } else {
      win?.close()
    }
  })

  ipcMain.on(IPC_CHANNELS.WINDOW_SET_ALWAYS_ON_TOP, (event, flag: boolean) => {
    BrowserWindow.fromWebContents(event.sender)?.setAlwaysOnTop(flag)
  })

  // ── 系统 ──

  ipcMain.handle(IPC_CHANNELS.SYSTEM_NOTIFICATION, (_, title: string, body: string) => {
    if (Notification.isSupported()) {
      new Notification({ title, body }).show()
    }
  })

  ipcMain.handle(IPC_CHANNELS.SYSTEM_GET_VERSION, () => {
    return app.getVersion()
  })
}
