import { useMemo } from 'react'
import type { Task } from '@shared/types'
import { getCalendarDays, formatDateKey } from '@/lib/date'
import { CalendarDayCell } from './CalendarDayCell'
import { useI18n } from '@/hooks/useI18n'

interface CalendarGridProps {
  year: number
  month: number
  tasksByDate: Record<string, Task[]>
  onTaskClick: (taskId: string) => void
  onDayClick: (date: Date) => void
  onEmptyClick: (date: Date) => void
}

export function CalendarGrid({
  year,
  month,
  tasksByDate,
  onTaskClick,
  onDayClick,
  onEmptyClick
}: CalendarGridProps): JSX.Element {
  const { t } = useI18n()

  const days = useMemo(() => getCalendarDays(year, month), [year, month])

  const weekdays = useMemo(() => t('calendar.weekdays').split(','), [t])

  return (
    <div className="flex-1 flex flex-col mx-4 mb-4 border-t border-l border-gray-100 dark:border-gray-800 rounded-lg overflow-hidden">
      {/* 星期标题行 */}
      <div className="grid grid-cols-7 bg-gray-50 dark:bg-gray-800/80 border-b border-gray-100 dark:border-gray-800">
        {weekdays.map((day, i) => (
          <div
            key={i}
            className="flex items-center justify-center h-8 text-[11px] font-medium text-gray-500 dark:text-gray-400 border-r border-gray-100 dark:border-gray-800 last:border-r-0"
          >
            {day}
          </div>
        ))}
      </div>

      {/* 日期网格 */}
      <div className="grid grid-cols-7 flex-1">
        {days.map((date, i) => {
          const key = formatDateKey(date)
          const tasks = tasksByDate[key] || []
          return (
            <CalendarDayCell
              key={i}
              date={date}
              year={year}
              month={month}
              tasks={tasks}
              onTaskClick={onTaskClick}
              onDayClick={onDayClick}
              onEmptyClick={onEmptyClick}
            />
          )
        })}
      </div>
    </div>
  )
}
