import { useEffect, useRef } from 'react'
import { useTaskStore } from '@/stores/useTaskStore'
import { useSettingsStore } from '@/stores/useSettingsStore'

const DEBOUNCE_MS = 500

/**
 * 自动保存 hook —— 监听 tasks/settings 变化，debounce 500ms 后保存
 */
export function useAutoSave(): void {
  const tasks = useTaskStore((s) => s.tasks)
  const trashedTasks = useTaskStore((s) => s.trashedTasks)
  const isTasksLoaded = useTaskStore((s) => s.isLoaded)
  const settings = useSettingsStore((s) => s.settings)
  const isSettingsLoaded = useSettingsStore((s) => s.isLoaded)

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // 保存任务
  useEffect(() => {
    if (!isTasksLoaded) return

    if (timerRef.current) clearTimeout(timerRef.current)

    timerRef.current = setTimeout(async () => {
      try {
        await window.api.tasks.save(tasks)
        await window.api.tasks.saveTrashed(trashedTasks)
      } catch (error) {
        console.error('自动保存任务失败:', error)
      }
    }, DEBOUNCE_MS)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [tasks, trashedTasks, isTasksLoaded])

  // 保存设置
  const settingsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!isSettingsLoaded) return

    if (settingsTimerRef.current) clearTimeout(settingsTimerRef.current)

    settingsTimerRef.current = setTimeout(async () => {
      try {
        await window.api.settings.save(settings)
      } catch (error) {
        console.error('自动保存设置失败:', error)
      }
    }, DEBOUNCE_MS)

    return () => {
      if (settingsTimerRef.current) clearTimeout(settingsTimerRef.current)
    }
  }, [settings, isSettingsLoaded])
}
