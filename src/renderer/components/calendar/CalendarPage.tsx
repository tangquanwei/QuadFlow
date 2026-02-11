import { useState, useMemo, useCallback } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useTaskStore } from '@/stores/useTaskStore'
import { useSettingsStore } from '@/stores/useSettingsStore'
import { getNextMonth, getPrevMonth, formatDateKey } from '@/lib/date'
import { CalendarHeader } from './CalendarHeader'
import type { CalendarDisplayMode } from './CalendarHeader'
import { CalendarGrid } from './CalendarGrid'
import { TaskDetail } from '@/components/task/TaskDetail'
import { TaskQuickAdd } from '@/components/task/TaskQuickAdd'
import { DayTasksModal } from './DayTasksModal'
import type { Task } from '@shared/types'

/**
 * 根据显示模式从任务中提取日期 key（yyyy-MM-dd）
 * - dueDate: 仅展示有截止日期的任务
 * - createdAt / updatedAt: 所有任务都有这两个字段
 */
function getDateKeyForMode(task: Task, mode: CalendarDisplayMode): string | null {
  switch (mode) {
    case 'dueDate':
      return task.dueDate // 可能为 null
    case 'createdAt':
      return task.createdAt.slice(0, 10) // ISO → yyyy-MM-dd
    case 'updatedAt':
      return task.updatedAt.slice(0, 10)
  }
}

export function CalendarPage(): JSX.Element {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [displayMode, setDisplayMode] = useState<CalendarDisplayMode>('dueDate')
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [quickAddDate, setQuickAddDate] = useState<string | null>(null)

  const showCompleted = useSettingsStore((s) => s.settings.display.showCompleted)

  // 获取所有非删除的任务，按当前显示模式分组
  const allTasks = useTaskStore((s) => s.tasks)
  const tasksByDate = useMemo(() => {
    const map: Record<string, Task[]> = {}
    for (const task of allTasks) {
      if (task.deletedAt) continue
      if (!showCompleted && task.status === 'done') continue

      const key = getDateKeyForMode(task, displayMode)
      if (!key) continue
      ;(map[key] ??= []).push(task)
    }
    return map
  }, [allTasks, showCompleted, displayMode])

  const handlePrev = useCallback(() => {
    const prev = getPrevMonth(year, month)
    setYear(prev.year)
    setMonth(prev.month)
  }, [year, month])

  const handleNext = useCallback(() => {
    const next = getNextMonth(year, month)
    setYear(next.year)
    setMonth(next.month)
  }, [year, month])

  const handleToday = useCallback(() => {
    const now = new Date()
    setYear(now.getFullYear())
    setMonth(now.getMonth())
  }, [])

  const handleTaskClick = useCallback((taskId: string) => {
    setSelectedTaskId(taskId)
  }, [])

  const handleDayClick = useCallback((date: Date) => {
    const key = formatDateKey(date)
    const dayTasks = tasksByDate[key]
    if (dayTasks && dayTasks.length > 0) {
      setSelectedDay(date)
    }
  }, [tasksByDate])

  /** 点击日历空白处 → 打开快速添加并预设该日期 */
  const handleEmptyClick = useCallback((date: Date) => {
    setQuickAddDate(formatDateKey(date))
    setQuickAddOpen(true)
  }, [])

  return (
    <div className="flex h-full">
      {/* 日历主体 */}
      <div className="flex-1 flex flex-col min-w-0">
        <CalendarHeader
          year={year}
          month={month}
          displayMode={displayMode}
          onDisplayModeChange={setDisplayMode}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
        />
        <CalendarGrid
          year={year}
          month={month}
          tasksByDate={tasksByDate}
          onTaskClick={handleTaskClick}
          onDayClick={handleDayClick}
          onEmptyClick={handleEmptyClick}
        />
      </div>

      {/* 任务详情侧面板 */}
      <AnimatePresence>
        {selectedTaskId && (
          <TaskDetail
            taskId={selectedTaskId}
            onClose={() => setSelectedTaskId(null)}
          />
        )}
      </AnimatePresence>

      {/* 当日全部任务弹窗 */}
      {selectedDay && (
        <DayTasksModal
          date={selectedDay}
          tasks={tasksByDate[formatDateKey(selectedDay)] || []}
          onClose={() => setSelectedDay(null)}
          onTaskClick={(id) => {
            setSelectedDay(null)
            setSelectedTaskId(id)
          }}
        />
      )}

      {/* 日历快速添加任务 */}
      <TaskQuickAdd
        open={quickAddOpen}
        onClose={() => {
          setQuickAddOpen(false)
          setQuickAddDate(null)
        }}
        defaultDueDate={quickAddDate}
      />
    </div>
  )
}
