import { useState, type KeyboardEvent } from 'react'
import { Plus, X, CheckCircle2, Circle } from 'lucide-react'
import type { SubTask } from '@shared/types'
import { useTaskStore } from '@/stores/useTaskStore'
import { clsx } from 'clsx'
import { useI18n } from '@/hooks/useI18n'

interface SubTaskListProps {
  taskId: string
  subtasks: SubTask[]
}

export function SubTaskList({ taskId, subtasks }: SubTaskListProps): JSX.Element {
  const [newTitle, setNewTitle] = useState('')
  const addSubTask = useTaskStore((s) => s.addSubTask)
  const toggleSubTask = useTaskStore((s) => s.toggleSubTask)
  const removeSubTask = useTaskStore((s) => s.removeSubTask)
  const { t } = useI18n()

  const handleAdd = (): void => {
    const title = newTitle.trim()
    if (!title) return
    addSubTask(taskId, title)
    setNewTitle('')
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter') handleAdd()
  }

  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
        {t('task.subtasks')} ({subtasks.filter((s) => s.completed).length}/{subtasks.length})
      </p>

      {subtasks.map((sub) => (
        <div
          key={sub.id}
          className="flex items-center gap-2 group px-2 py-1 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700/50"
        >
          <button
            onClick={() => toggleSubTask(taskId, sub.id)}
            className={clsx(
              'flex-shrink-0 transition-colors',
              sub.completed
                ? 'text-green-500'
                : 'text-gray-300 hover:text-gray-500 dark:text-gray-600'
            )}
          >
            {sub.completed ? <CheckCircle2 size={14} /> : <Circle size={14} />}
          </button>
          <span
            className={clsx(
              'flex-1 text-sm',
              sub.completed && 'line-through text-gray-400 dark:text-gray-500'
            )}
          >
            {sub.title}
          </span>
          <button
            onClick={() => removeSubTask(taskId, sub.id)}
            className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all"
          >
            <X size={12} />
          </button>
        </div>
      ))}

      {/* 添加子任务输入框 */}
      <div className="flex items-center gap-1.5 mt-2">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t('task.addSubtask')}
          className="flex-1 text-sm h-7 px-2 rounded border border-gray-200 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder:text-gray-400"
        />
        <button
          onClick={handleAdd}
          disabled={!newTitle.trim()}
          className="h-7 w-7 flex items-center justify-center rounded text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 disabled:opacity-40 transition-colors"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  )
}
