import { motion, AnimatePresence } from 'framer-motion'
import { X, Trash2, CalendarDays, Tag } from 'lucide-react'
import { clsx } from 'clsx'
import type { QuadrantType } from '@shared/types'
import { useTaskStore } from '@/stores/useTaskStore'
import { QUADRANTS, PRIORITY_CONFIG, STATUS_CONFIG, QUADRANT_ORDER } from '@/lib/constants'
import { formatDate, formatRelativeTime } from '@/lib/date'
import { SubTaskList } from './SubTaskList'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { useI18n } from '@/hooks/useI18n'

interface TaskDetailProps {
  taskId: string | null
  onClose: () => void
}

export function TaskDetail({ taskId, onClose }: TaskDetailProps): JSX.Element {
  const { t } = useI18n()
  const task = useTaskStore((s) => (taskId ? s.tasks.find((t) => t.id === taskId) : undefined))
  const updateTask = useTaskStore((s) => s.updateTask)
  const deleteTask = useTaskStore((s) => s.deleteTask)

  return (
    <AnimatePresence>
      {task && (
        <motion.aside
          key="detail-panel"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 380, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="h-full border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden"
        >
          <div className="flex flex-col h-full w-[380px]">
            {/* 头部 */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <span>{QUADRANTS[task.quadrant].icon}</span>
                <span
                  className="text-xs font-medium px-2 py-0.5 rounded-full"
                  style={{
                    color: QUADRANTS[task.quadrant].textColor,
                    backgroundColor: QUADRANTS[task.quadrant].bgColor
                  }}
                >
                  {t(`quadrant.${task.quadrant}.title`)}
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            {/* 内容 */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              {/* 标题 */}
              <input
                value={task.title}
                onChange={(e) => updateTask(task.id, { title: e.target.value })}
                className="w-full text-lg font-semibold bg-transparent border-none focus:outline-none text-gray-900 dark:text-gray-100 placeholder:text-gray-300"
                placeholder={t('task.title')}
              />

              {/* 描述 */}
              <textarea
                value={task.description}
                onChange={(e) => updateTask(task.id, { description: e.target.value })}
                placeholder={t('task.description')}
                rows={3}
                className="w-full text-sm bg-transparent border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-700 dark:text-gray-300 placeholder:text-gray-400"
              />

              {/* 属性网格 */}
              <div className="grid grid-cols-2 gap-3">
                {/* 象限 */}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">{t('task.quadrant')}</label>
                  <Select
                    value={task.quadrant}
                    onChange={(e) =>
                      updateTask(task.id, { quadrant: e.target.value as QuadrantType })
                    }
                    options={QUADRANT_ORDER.map((q) => ({
                      value: q,
                      label: `${QUADRANTS[q].icon} ${t(`quadrant.${q}.title`)}`
                    }))}
                  />
                </div>

                {/* 优先级 */}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">{t('task.priority')}</label>
                  <Select
                    value={task.priority}
                    onChange={(e) =>
                      updateTask(task.id, {
                        priority: e.target.value as 'low' | 'medium' | 'high' | 'urgent'
                      })
                    }
                    options={Object.entries(PRIORITY_CONFIG).map(([key, val]) => ({
                      value: key,
                      label: t(`priority.${key}`)
                    }))}
                  />
                </div>

                {/* 状态 */}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">{t('task.status')}</label>
                  <Select
                    value={task.status}
                    onChange={(e) =>
                      updateTask(task.id, {
                        status: e.target.value as 'todo' | 'in_progress' | 'done' | 'archived'
                      })
                    }
                    options={Object.entries(STATUS_CONFIG).map(([key, val]) => ({
                      value: key,
                      label: t(`status.${key}`)
                    }))}
                  />
                </div>

                {/* 截止日期 */}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">
                    <CalendarDays size={12} className="inline mr-1" />
                    {t('task.dueDate')}
                  </label>
                  <Input
                    type="date"
                    value={task.dueDate || ''}
                    onChange={(e) =>
                      updateTask(task.id, { dueDate: e.target.value || null })
                    }
                  />
                </div>
              </div>

              {/* 标签 */}
              <div>
                <label className="text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                  <Tag size={12} />
                  {t('task.tags')}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {task.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                    >
                      #{tag}
                      <button
                        onClick={() =>
                          updateTask(task.id, {
                            tags: task.tags.filter((t) => t !== tag)
                          })
                        }
                        className="text-gray-400 hover:text-red-500"
                      >
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                  <TagInput
                    onAdd={(tag) =>
                      updateTask(task.id, { tags: [...task.tags, tag] })
                    }
                  />
                </div>
              </div>

              {/* 子任务 */}
              <SubTaskList taskId={task.id} subtasks={task.subtasks} />
            </div>

            {/* 底部操作 */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700">
              <div className="text-[10px] text-gray-400">
                {t('task.createdAt')} {formatRelativeTime(task.createdAt)}
                {task.completedAt && ` · ${t('task.completedAt')} ${formatDate(task.completedAt)}`}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  deleteTask(task.id)
                  onClose()
                }}
                className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <Trash2 size={14} />
                {t('task.delete')}
              </Button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

/** 简易标签输入 */
function TagInput({ onAdd }: { onAdd: (tag: string) => void }): JSX.Element {
  const { t } = useI18n()
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter') {
      const val = e.currentTarget.value.trim()
      if (val) {
        onAdd(val)
        e.currentTarget.value = ''
      }
    }
  }

  return (
    <input
      onKeyDown={handleKeyDown}
      placeholder={t('task.addTag')}
      className="text-xs w-16 bg-transparent border-none focus:outline-none focus:w-24 transition-all text-gray-400 placeholder:text-gray-400"
    />
  )
}
