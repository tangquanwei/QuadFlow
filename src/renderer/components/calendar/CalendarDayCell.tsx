import { clsx } from 'clsx'
import { isToday } from 'date-fns'
import type { Task } from '@shared/types'
import { QUADRANTS } from '@/lib/constants'
import { isCurrentMonth } from '@/lib/date'
import { useI18n } from '@/hooks/useI18n'

interface CalendarDayCellProps {
  date: Date
  year: number
  month: number
  tasks: Task[]
  onTaskClick: (taskId: string) => void
  onDayClick: (date: Date) => void
  /** 点击空白区域（非任务）时触发，用于创建任务 */
  onEmptyClick: (date: Date) => void
}

const MAX_VISIBLE_TASKS = 3

export function CalendarDayCell({
  date,
  year,
  month,
  tasks,
  onTaskClick,
  onDayClick,
  onEmptyClick
}: CalendarDayCellProps): JSX.Element {
  const { t } = useI18n()
  const today = isToday(date)
  const inMonth = isCurrentMonth(date, year, month)
  const dayNum = date.getDate()
  const hasOverdue = tasks.some(
    (task) => task.status !== 'done' && task.status !== 'archived'
  )

  const visibleTasks = tasks.slice(0, MAX_VISIBLE_TASKS)
  const remainingCount = tasks.length - MAX_VISIBLE_TASKS

  return (
    <div
      onClick={() => {
        if (tasks.length > 0) {
          onDayClick(date)
        } else {
          onEmptyClick(date)
        }
      }}
      className={clsx(
        'flex flex-col min-h-[100px] p-1.5 border-b border-r border-gray-100 dark:border-gray-800 cursor-pointer group',
        'transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50',
        !inMonth && 'bg-gray-50/50 dark:bg-gray-900/50'
      )}
    >
      {/* 日期数字 */}
      <div className="flex items-center justify-between mb-1">
        <span
          className={clsx(
            'inline-flex items-center justify-center text-xs font-medium w-6 h-6 rounded-full',
            today
              ? 'bg-blue-600 text-white'
              : inMonth
                ? 'text-gray-700 dark:text-gray-300'
                : 'text-gray-400 dark:text-gray-600'
          )}
        >
          {dayNum}
        </span>
        {/* 任务密集度指示 */}
        {tasks.length >= 5 && inMonth && (
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title={`${tasks.length} tasks`} />
        )}
      </div>

      {/* 任务列表 */}
      <div className="flex-1 space-y-0.5 overflow-hidden">
        {visibleTasks.map((task) => {
          const config = QUADRANTS[task.quadrant]
          const isDone = task.status === 'done'
          return (
            <button
              key={task.id}
              onClick={(e) => {
                e.stopPropagation()
                onTaskClick(task.id)
              }}
              className={clsx(
                'w-full flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] leading-tight text-left',
                'truncate transition-colors',
                'hover:ring-1 hover:ring-gray-300 dark:hover:ring-gray-600',
                isDone && 'opacity-50 line-through'
              )}
              style={{
                backgroundColor: config.bgColor + '60',
                color: isDone ? undefined : config.textColor
              }}
              title={`${config.icon} ${task.title}`}
            >
              <span
                className="flex-shrink-0 w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: config.color }}
              />
              <span className="truncate">{task.title}</span>
            </button>
          )
        })}

        {remainingCount > 0 && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDayClick(date)
            }}
            className="w-full text-[10px] text-gray-400 hover:text-blue-500 text-left px-1.5 transition-colors"
          >
            {t('calendar.moreTasks', { count: remainingCount })}
          </button>
        )}
      </div>

      {/* 悬浮时显示添加按钮 */}
      {inMonth && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onEmptyClick(date)
          }}
          className="mt-auto self-center opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-blue-500 dark:text-gray-600 dark:hover:text-blue-400 pb-0.5"
          title={t('calendar.addTask')}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <line x1="7" y1="3" x2="7" y2="11" />
            <line x1="3" y1="7" x2="11" y2="7" />
          </svg>
        </button>
      )}
    </div>
  )
}
