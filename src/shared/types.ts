// ── 象限类型 ──
export type QuadrantType = 'Q1' | 'Q2' | 'Q3' | 'Q4'

// ── 任务状态 ──
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'archived'

// ── 优先级 ──
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

// ── 子任务 ──
export interface SubTask {
  id: string
  title: string
  done: boolean
  createdAt: string
}

// ── 任务 ──
export interface Task {
  id: string
  title: string
  description: string
  quadrant: QuadrantType
  status: TaskStatus
  priority: TaskPriority
  tags: string[]
  dueDate: string | null
  estimatedMinutes: number | null
  actualMinutes: number | null
  subtasks: SubTask[]
  order: number
  createdAt: string
  updatedAt: string
  completedAt: string | null
  deletedAt: string | null // 软删除 → 回收站
}

// ── 任务创建输入 ──
export type TaskInput = Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt' | 'deletedAt'>

// ── 任务筛选 ──
export interface TaskFilter {
  quadrant?: QuadrantType
  status?: TaskStatus
  priority?: TaskPriority
  tags?: string[]
  searchQuery?: string
}

// ── 设置 ──
export interface Settings {
  theme: 'light' | 'dark' | 'system'
  language: 'zh-CN' | 'en'
  window: {
    alwaysOnTop: boolean
    minimizeToTray: boolean
    startMinimized: boolean
  }
  notifications: {
    enabled: boolean
    sound: boolean
    beforeDueMinutes: number
    dailyPlanTime: string
    dailyReviewTime: string
  }
  display: {
    showCompleted: boolean
    sortBy: 'dueDate' | 'priority' | 'createdAt'
    sortOrder: 'asc' | 'desc'
  }
  backup: {
    autoBackup: boolean
    maxBackups: number
  }
}

// ── 存储 Schema ──
export interface StoreSchema {
  tasks: Task[]
  trashedTasks: Task[]
  settings: Settings
  meta: {
    version: string
    lastBackup: string | null
  }
}

// ── IPC 通道名 ──
export const IPC_CHANNELS = {
  // 任务
  TASKS_GET_ALL: 'tasks:getAll',
  TASKS_SAVE: 'tasks:save',
  TASKS_GET_TRASHED: 'tasks:getTrashed',
  TASKS_SAVE_TRASHED: 'tasks:saveTrashed',
  // 设置
  SETTINGS_GET: 'settings:get',
  SETTINGS_SAVE: 'settings:save',
  // 数据
  DATA_EXPORT: 'data:export',
  DATA_IMPORT: 'data:import',
  // 窗口
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_MAXIMIZE: 'window:maximize',
  WINDOW_CLOSE: 'window:close',
  WINDOW_SET_ALWAYS_ON_TOP: 'window:setAlwaysOnTop',
  // 系统
  SYSTEM_NOTIFICATION: 'system:notification',
  SYSTEM_GET_VERSION: 'system:getVersion'
} as const

// ── 默认设置 ──
export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  language: 'zh-CN',
  window: {
    alwaysOnTop: false,
    minimizeToTray: true,
    startMinimized: false
  },
  notifications: {
    enabled: true,
    sound: true,
    beforeDueMinutes: 15,
    dailyPlanTime: '08:00',
    dailyReviewTime: '21:00'
  },
  display: {
    showCompleted: false,
    sortBy: 'dueDate',
    sortOrder: 'asc'
  },
  backup: {
    autoBackup: true,
    maxBackups: 30
  }
}
