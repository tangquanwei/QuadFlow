import { RotateCcw, Trash2, AlertCircle } from 'lucide-react'
import { useTaskStore } from '@/stores/useTaskStore'
import { QUADRANTS } from '@/lib/constants'
import { formatRelativeTime } from '@/lib/date'
import { Button } from '@/components/ui/Button'
import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { useI18n } from '@/hooks/useI18n'

export function TrashPage(): JSX.Element {
  const { t } = useI18n()
  const trashedTasks = useTaskStore((s) => s.trashedTasks)
  const restoreTask = useTaskStore((s) => s.restoreTask)
  const permanentDelete = useTaskStore((s) => s.permanentDelete)
  const emptyTrash = useTaskStore((s) => s.emptyTrash)
  const [confirmEmpty, setConfirmEmpty] = useState(false)

  return (
    <div className="max-w-2xl mx-auto px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {t('trash.title')}
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {t('trash.count', { count: trashedTasks.length })}
          </p>
        </div>
        {trashedTasks.length > 0 && (
          <Button
            variant="danger"
            size="sm"
            onClick={() => setConfirmEmpty(true)}
          >
            <Trash2 size={14} />
            {t('trash.emptyButton')}
          </Button>
        )}
      </div>

      {trashedTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <Trash2 size={40} className="mb-3 opacity-30" />
          <p className="text-sm">{t('trash.empty')}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {trashedTasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <span>{QUADRANTS[task.quadrant].icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 dark:text-gray-300 truncate">
                  {task.title}
                </p>
                <p className="text-[10px] text-gray-400">
                  {task.deletedAt ? t('trash.deletedAt', { time: formatRelativeTime(task.deletedAt) }) : ''}
                </p>
              </div>
              <button
                onClick={() => restoreTask(task.id)}
                className="p-1.5 rounded text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                title={t('trash.restore')}
              >
                <RotateCcw size={14} />
              </button>
              <button
                onClick={() => permanentDelete(task.id)}
                className="p-1.5 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                title={t('trash.permanentDelete')}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 清空确认弹窗 */}
      <Modal
        open={confirmEmpty}
        onClose={() => setConfirmEmpty(false)}
        title={t('trash.confirmTitle')}
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <AlertCircle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-red-700 dark:text-red-300">
              {t('trash.confirmMessage', { count: trashedTasks.length })}
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setConfirmEmpty(false)}>
              {t('trash.cancel')}
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                emptyTrash()
                setConfirmEmpty(false)
              }}
            >
              {t('trash.confirm')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
