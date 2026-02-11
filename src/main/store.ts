import Store from 'electron-store'
import { writeFileSync, readFileSync, mkdirSync, readdirSync, unlinkSync } from 'fs'
import { join, dirname } from 'path'
import { app } from 'electron'
import type { StoreSchema, Task, Settings } from '../shared/types'
import { DEFAULT_SETTINGS } from '../shared/types'

// electron-store 实例
const store = new Store<StoreSchema>({
  defaults: {
    tasks: [],
    trashedTasks: [],
    settings: DEFAULT_SETTINGS,
    meta: {
      version: '1.0.0',
      lastBackup: null
    }
  }
})

// ── 任务操作 ──

export function getTasks(): Task[] {
  return store.get('tasks', [])
}

export function saveTasks(tasks: Task[]): void {
  store.set('tasks', tasks)
}

export function getTrashedTasks(): Task[] {
  return store.get('trashedTasks', [])
}

export function saveTrashedTasks(tasks: Task[]): void {
  store.set('trashedTasks', tasks)
}

// ── 设置操作 ──

export function getSettings(): Settings {
  return store.get('settings', DEFAULT_SETTINGS)
}

export function saveSettings(settings: Settings): void {
  store.set('settings', settings)
}

// ── 数据导出 ──

export function exportData(filePath: string): void {
  const data = {
    app: 'QuadFlow',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    data: {
      tasks: store.get('tasks'),
      trashedTasks: store.get('trashedTasks'),
      settings: store.get('settings')
    }
  }
  writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
}

// ── 数据导入 ──

export function importData(filePath: string): Task[] | null {
  try {
    const raw = readFileSync(filePath, 'utf-8')
    const data = JSON.parse(raw)

    if (data.app !== 'QuadFlow' || !data.data?.tasks) {
      return null
    }

    const tasks = data.data.tasks as Task[]
    store.set('tasks', tasks)

    if (data.data.trashedTasks) {
      store.set('trashedTasks', data.data.trashedTasks)
    }
    if (data.data.settings) {
      store.set('settings', data.data.settings)
    }

    return tasks
  } catch {
    return null
  }
}

// ── 自动备份 ──

export function autoBackup(): void {
  const backupDir = join(app.getPath('userData'), 'backups')
  mkdirSync(backupDir, { recursive: true })

  const today = new Date().toISOString().split('T')[0]
  const backupPath = join(backupDir, `${today}.json`)

  const data = {
    tasks: store.get('tasks'),
    trashedTasks: store.get('trashedTasks'),
    settings: store.get('settings'),
    backedUpAt: new Date().toISOString()
  }

  writeFileSync(backupPath, JSON.stringify(data, null, 2), 'utf-8')

  // 清理旧备份
  const maxBackups = store.get('settings.backup.maxBackups', 30) as number
  const files = readdirSync(backupDir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .reverse()

  if (files.length > maxBackups) {
    files.slice(maxBackups).forEach((f) => {
      unlinkSync(join(backupDir, f))
    })
  }

  store.set('meta.lastBackup', new Date().toISOString())
}
