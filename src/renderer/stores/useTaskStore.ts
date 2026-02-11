import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { Task, TaskInput, QuadrantType, SubTask } from '@shared/types'

interface TaskState {
  tasks: Task[]
  trashedTasks: Task[]
  isLoaded: boolean

  // 初始化
  loadTasks: () => Promise<void>

  // CRUD
  addTask: (input: TaskInput) => Task
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  permanentDelete: (id: string) => void
  restoreTask: (id: string) => void
  emptyTrash: () => void

  // 状态变更
  toggleTaskStatus: (id: string) => void
  moveToQuadrant: (id: string, quadrant: QuadrantType) => void

  // 子任务
  addSubTask: (taskId: string, title: string) => void
  toggleSubTask: (taskId: string, subTaskId: string) => void
  removeSubTask: (taskId: string, subTaskId: string) => void

  // 排序
  reorderTasks: (quadrant: QuadrantType, taskIds: string[]) => void

  // 获取
  getTaskById: (id: string) => Task | undefined
  getTasksByQuadrant: (quadrant: QuadrantType) => Task[]
  getActiveTasks: () => Task[]
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  trashedTasks: [],
  isLoaded: false,

  loadTasks: async () => {
    try {
      const tasks = await window.api.tasks.getAll()
      const trashedTasks = await window.api.tasks.getTrashed()
      set({ tasks, trashedTasks, isLoaded: true })
    } catch (error) {
      console.error('加载任务失败:', error)
      set({ isLoaded: true })
    }
  },

  addTask: (input: TaskInput) => {
    const now = new Date().toISOString()
    const { tasks } = get()

    // 计算同象限任务的最大 order
    const sameQuadrantTasks = tasks.filter(
      (t) => t.quadrant === input.quadrant && !t.deletedAt
    )
    const maxOrder = sameQuadrantTasks.reduce(
      (max, t) => Math.max(max, t.order),
      -1
    )

    const newTask: Task = {
      id: nanoid(),
      title: input.title,
      description: input.description || '',
      quadrant: input.quadrant,
      status: 'todo',
      priority: input.priority || 'medium',
      tags: input.tags || [],
      dueDate: input.dueDate || null,
      subtasks: [],
      order: maxOrder + 1,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
      estimatedMinutes: null,
      actualMinutes: null
    }

    set({ tasks: [...tasks, newTask] })
    return newTask
  },

  updateTask: (id: string, updates: Partial<Task>) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      )
    }))
  },

  deleteTask: (id: string) => {
    // 软删除 → 移入回收站
    const now = new Date().toISOString()
    set((state) => {
      const task = state.tasks.find((t) => t.id === id)
      if (!task) return state

      const deletedTask = { ...task, deletedAt: now, updatedAt: now }
      return {
        tasks: state.tasks.filter((t) => t.id !== id),
        trashedTasks: [...state.trashedTasks, deletedTask]
      }
    })
  },

  permanentDelete: (id: string) => {
    set((state) => ({
      trashedTasks: state.trashedTasks.filter((t) => t.id !== id)
    }))
  },

  restoreTask: (id: string) => {
    set((state) => {
      const task = state.trashedTasks.find((t) => t.id === id)
      if (!task) return state

      const restoredTask = { ...task, deletedAt: null, updatedAt: new Date().toISOString() }
      return {
        trashedTasks: state.trashedTasks.filter((t) => t.id !== id),
        tasks: [...state.tasks, restoredTask]
      }
    })
  },

  emptyTrash: () => {
    set({ trashedTasks: [] })
  },

  toggleTaskStatus: (id: string) => {
    const now = new Date().toISOString()
    set((state) => ({
      tasks: state.tasks.map((t) => {
        if (t.id !== id) return t
        const isDone = t.status === 'done'
        return {
          ...t,
          status: isDone ? 'todo' : 'done',
          completedAt: isDone ? null : now,
          updatedAt: now
        }
      })
    }))
  },

  moveToQuadrant: (id: string, quadrant: QuadrantType) => {
    const { tasks } = get()
    const sameQuadrantTasks = tasks.filter(
      (t) => t.quadrant === quadrant && !t.deletedAt && t.id !== id
    )
    const maxOrder = sameQuadrantTasks.reduce(
      (max, t) => Math.max(max, t.order),
      -1
    )

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id
          ? { ...t, quadrant, order: maxOrder + 1, updatedAt: new Date().toISOString() }
          : t
      )
    }))
  },

  addSubTask: (taskId: string, title: string) => {
    const newSubTask: SubTask = {
      id: nanoid(),
      title,
      done: false,
      createdAt: new Date().toISOString()
    }
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: [...t.subtasks, newSubTask],
              updatedAt: new Date().toISOString()
            }
          : t
      )
    }))
  },

  toggleSubTask: (taskId: string, subTaskId: string) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((st) =>
                st.id === subTaskId ? { ...st, done: !st.done } : st
              ),
              updatedAt: new Date().toISOString()
            }
          : t
      )
    }))
  },

  removeSubTask: (taskId: string, subTaskId: string) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.filter((st) => st.id !== subTaskId),
              updatedAt: new Date().toISOString()
            }
          : t
      )
    }))
  },

  reorderTasks: (quadrant: QuadrantType, taskIds: string[]) => {
    set((state) => ({
      tasks: state.tasks.map((t) => {
        if (t.quadrant !== quadrant) return t
        const newOrder = taskIds.indexOf(t.id)
        if (newOrder === -1) return t
        return { ...t, order: newOrder, updatedAt: new Date().toISOString() }
      })
    }))
  },

  getTaskById: (id: string) => {
    return get().tasks.find((t) => t.id === id)
  },

  getTasksByQuadrant: (quadrant: QuadrantType) => {
    return get()
      .tasks.filter((t) => t.quadrant === quadrant && !t.deletedAt)
      .sort((a, b) => a.order - b.order)
  },

  getActiveTasks: () => {
    return get().tasks.filter((t) => !t.deletedAt)
  }
}))
