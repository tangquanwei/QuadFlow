import type { Task } from '@shared/types'
import { QUADRANTS, PRIORITY_CONFIG } from '@/lib/constants'
import { formatDate } from '@/lib/date'
import { Modal } from '@/components/ui/Modal'
import { useI18n } from '@/hooks/useI18n'
import { clsx } from 'clsx'
import { CheckCircle2, Circle, Clock } from 'lucide-react'

interface DayTasksModalProps {
  date: Date
  tasks: Task[]
  onClose: () => void
  onTaskClick: (taskId: string) => void
}

export function DayTasksModal({
  date,
  tasks,
  onClose,
  onTaskClick
}: DayTasksModalProps): JSX.Element {
  const { t } = useI18n()

  // 格式化日期用于标题
  const dateStr = `${date.getMonth() + 1}/${date.getDate()}`

  return (
    <Modal
      open={true}
      onClose={onClose}
      title={t('calendar.tasksOnDay', { date: dateStr })}
    >
      <div className="space-y-2 max-h-80 overflow-y-auto">
        {tasks.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            {t('calendar.noTasks')}
          </p>
        ) : (
          tasks.map((task) => {
            const config = QUADRANTS[task.quadrant]
            const isDone = task.status === 'done'
            return (
              <button
                key={task.id}
                onClick={() => onTaskClick(task.id)}
                className={clsx(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left',
                  'border transition-colors',
                  'hover:shadow-sm hover:border-gray-300 dark:hover:border-gray-500',
                  isDone
                    ? 'opacity-60 border-gray-200 dark:border-gray-700'
                    : 'border-gray-200 dark:border-gray-700'
                )}
              >
                {/* 完成状态 */}
                <span className={clsx(
                  'flex-shrink-0',
                  isDone ? 'text-green-500' : 'text-gray-300 dark:text-gray-600'
                )}>
                  {isDone ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                </span>

                {/* 象限颜色条 */}
                <span
                  className="flex-shrink-0 w-1 h-8 rounded-full"
                  style={{ backgroundColor: config.color }}
                />

                {/* 内容 */}
                <div className="flex-1 min-w-0">
                  <p className={clsx(
                    'text-sm font-medium truncate',
                    isDone
                      ? 'line-through text-gray-400 dark:text-gray-500'
                      : 'text-gray-800 dark:text-gray-200'
                  )}>
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                      style={{
                        color: PRIORITY_CONFIG[task.priority].color,
                        backgroundColor: PRIORITY_CONFIG[task.priority].color + '18'
                      }}
                    >
                      {t(`priority.${task.priority}`)}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {config.icon} {t(`quadrant.${task.quadrant}.title`)}
                    </span>
                  </div>
                </div>
              </button>
            )
          })
        )}
      </div>
    </Modal>
  )
}
