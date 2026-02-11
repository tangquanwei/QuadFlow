import { app, BrowserWindow, globalShortcut, shell, nativeImage } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { setupIpcHandlers } from './ipc'
import { createTray, destroyTray } from './tray'
import { autoBackup, getSettings } from './store'

let mainWindow: BrowserWindow | null = null

/** 获取应用图标路径（开发 / 打包均可用） */
function getIconPath(): string {
  // 开发模式：相对于 out/main/ 目录
  // 打包后：resources 在 app.asar 同级
  if (is.dev) {
    return join(__dirname, '../../resources/icon.png')
  }
  return join(process.resourcesPath, 'icon.png')
}

function createWindow(): void {
  const appIcon = nativeImage.createFromPath(getIconPath())

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    show: false,
    frame: false,
    icon: appIcon,
    titleBarStyle: 'hiddenInset',
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    const settings = getSettings()
    if (!settings.window.startMinimized) {
      mainWindow?.show()
    }
  })

  // 外部链接用系统浏览器打开
  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // 开发模式自动打开 DevTools 方便调试
  if (is.dev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  }

  // 捕获渲染进程日志输出到主进程控制台
  mainWindow.webContents.on('console-message', (_event, level, message, line, sourceId) => {
    console.log(`[Renderer ${level}] ${message} (${sourceId}:${line})`)
  })

  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDesc, validatedURL) => {
    console.error(`[did-fail-load] ${errorCode}: ${errorDesc} URL: ${validatedURL}`)
  })

  // 加载页面
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // 创建托盘
  createTray(mainWindow)
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.quanwei.quadflow')

  // 开发模式下 F12 打开 DevTools
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // 注册 IPC 处理器
  setupIpcHandlers()

  // 创建窗口
  createWindow()

  // 注册全局快捷键
  globalShortcut.register('CommandOrControl+Shift+Q', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide()
      } else {
        mainWindow.show()
        mainWindow.focus()
      }
    }
  })

  // 自动备份
  const settings = getSettings()
  if (settings.backup.autoBackup) {
    autoBackup()
  }

  // macOS: 点击 dock 图标重新创建窗口
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    } else {
      mainWindow?.show()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
  destroyTray()
})
