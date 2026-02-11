import { Tray, Menu, nativeImage, BrowserWindow, app } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import { getTasks } from './store'

let tray: Tray | null = null

export function createTray(mainWindow: BrowserWindow): Tray {
  // 使用应用图标（兼容开发 / 打包路径）
  const iconPath = is.dev
    ? join(__dirname, '../../resources/icon.png')
    : join(process.resourcesPath, 'icon.png')
  let icon: Electron.NativeImage

  try {
    icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 })
  } catch {
    // 创建一个简单的默认图标
    icon = nativeImage.createEmpty()
  }

  tray = new Tray(icon)
  tray.setToolTip('QuadFlow 象限心流')

  // 点击托盘图标显示窗口
  tray.on('click', () => {
    if (mainWindow.isVisible()) {
      mainWindow.focus()
    } else {
      mainWindow.show()
    }
  })

  updateTrayMenu(mainWindow)
  return tray
}

export function updateTrayMenu(mainWindow: BrowserWindow): void {
  if (!tray) return

  const tasks = getTasks()
  const activeTasks = tasks.filter((t) => !t.deletedAt && t.status !== 'done')

  const q1Count = activeTasks.filter((t) => t.quadrant === 'Q1').length
  const q2Count = activeTasks.filter((t) => t.quadrant === 'Q2').length
  const q3Count = activeTasks.filter((t) => t.quadrant === 'Q3').length
  const q4Count = activeTasks.filter((t) => t.quadrant === 'Q4').length

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '打开 QuadFlow',
      click: () => {
        mainWindow.show()
        mainWindow.focus()
      }
    },
    { type: 'separator' },
    { label: `🔴 Q1: ${q1Count} 个任务`, enabled: false },
    { label: `🟢 Q2: ${q2Count} 个任务`, enabled: false },
    { label: `🟡 Q3: ${q3Count} 个任务`, enabled: false },
    { label: `⚪ Q4: ${q4Count} 个任务`, enabled: false },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)
}

export function destroyTray(): void {
  tray?.destroy()
  tray = null
}
