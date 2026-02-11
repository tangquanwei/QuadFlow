import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { clsx } from 'clsx'
import { CheckCircle2, Circle, Clock, Tag } from 'lucide-react'
import type { Task } from '@shared/types'
import { QUADRANTS, PRIORITY_CONFIG } from '@/lib/constants'
import { formatDate, isOverdue, isDueSoon } from '@/lib/date'
import { useTaskStore } from '@/stores/useTaskStore'
import { useI18n } from '@/hooks/useI18n'

interface TaskCardProps {
  task: Task
  onClick?: () => void
  isDragging?: boolean
}

export function TaskCard({ task, onClick, isDragging }: TaskCardProps): JSX.Element {
  const toggleTaskStatus = useTaskStore((s) => s.toggleTaskStatus)
  const config = QUADRANTS[task.quadrant]
  const { t } = useI18n()

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  }

  const isDone = task.status === 'done'
  const overdue = isOverdue(task.dueDate)
  const dueSoon = isDueSoon(task.dueDate)
  const subtaskDone = task.subtasks.filter((s) => s.done).length
  const subtaskTotal = task.subtasks.length

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={clsx(
        'group px-3 py-2 rounded-lg border cursor-pointer',
        'bg-white dark:bg-gray-800 transition-all duration-150',
        'hover:shadow-md hover:-translate-y-0.5',
        isDragging || isSortableDragging
          ? 'shadow-xl opacity-90 rotate-2 scale-105'
          : 'shadow-sm',
        isDone && 'opacity-60'
      )}
      style={{
        ...style,
        borderColor: config.borderColor + '80'
      }}
    >
      <div className="flex items-start gap-2">
        {/* 完成状态 */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            toggleTaskStatus(task.id)
          }}
          className={clsx(
            'mt-0.5 flex-shrink-0 transition-colors',
            isDone
              ? 'text-green-500'
              : 'text-gray-300 hover:text-gray-500 dark:text-gray-600 dark:hover:text-gray-400'
          )}
        >
          {isDone ? <CheckCircle2 size={16} /> : <Circle size={16} />}
        </button>

        {/* 内容 */}
        <div className="flex-1 min-w-0">
          <p
            className={clsx(
              'text-sm font-medium leading-snug truncate',
              'text-gray-800 dark:text-gray-200',
              isDone && 'line-through text-gray-400 dark:text-gray-500'
            )}
          >
            {task.title}
          </p>

          {/* 元信息行 */}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {/* 优先级 */}
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
              style={{
                color: PRIORITY_CONFIG[task.priority].color,
                backgroundColor: PRIORITY_CONFIG[task.priority].color + '18'
              }}
            >
              {t(`priority.${task.priority}`)}
            </span>

            {/* 截止日期 */}
            {task.dueDate && (
              <span
                className={clsx(
                  'flex items-center gap-0.5 text-[10px]',
                  overdue
                    ? 'text-red-500 font-medium'
                    : dueSoon
                      ? 'text-amber-500'
                      : 'text-gray-400'
                )}
              >
                <Clock size={10} />
                {formatDate(task.dueDate)}
              </span>
            )}

            {/* 标签 */}
            {task.tags.length > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-gray-400">
                <Tag size={10} />
                {task.tags[0]}
                {task.tags.length > 1 && `+${task.tags.length - 1}`}
              </span>
            )}

            {/* 子任务进度 */}
            {subtaskTotal > 0 && (
              <span className="text-[10px] text-gray-400">
                ✓ {subtaskDone}/{subtaskTotal}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
