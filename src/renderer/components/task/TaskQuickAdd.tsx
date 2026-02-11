import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap } from 'lucide-react'
import type { QuadrantType } from '@shared/types'
import { parseTaskInput } from '@/lib/task-parser'
import { QUADRANTS, QUADRANT_ORDER } from '@/lib/constants'
import { useTaskStore } from '@/stores/useTaskStore'
import { Modal } from '@/components/ui/Modal'
import { clsx } from 'clsx'
import { useI18n } from '@/hooks/useI18n'

interface TaskQuickAddProps {
  open: boolean
  onClose: () => void
  defaultQuadrant?: QuadrantType
  /** 预设截止日期，格式 yyyy-MM-dd，日历空白处点击时传入 */
  defaultDueDate?: string | null
}

export function TaskQuickAdd({
  open,
  onClose,
  defaultQuadrant = 'Q1',
  defaultDueDate = null
}: TaskQuickAddProps): JSX.Element {
  const [input, setInput] = useState('')
  const [selectedQuadrant, setSelectedQuadrant] = useState<QuadrantType>(defaultQuadrant)
  const inputRef = useRef<HTMLInputElement>(null)
  const addTask = useTaskStore((s) => s.addTask)
  const { t } = useI18n()

  useEffect(() => {
    if (open) {
      setInput('')
      setSelectedQuadrant(defaultQuadrant)
      // 延迟聚焦，等待动画
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open, defaultQuadrant])

  const handleSubmit = (): void => {
    if (!input.trim()) return

    const parsed = parseTaskInput(input)
    addTask({
      title: parsed.title,
      description: '',
      quadrant: parsed.quadrant || selectedQuadrant,
      status: 'todo',
      priority: parsed.priority || 'medium',
      tags: parsed.tags,
      dueDate: parsed.dueDate || defaultDueDate,
      estimatedMinutes: null,
      actualMinutes: null,
      subtasks: [],
      order: 0
    })

    setInput('')
    onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const parsed = input.trim() ? parseTaskInput(input) : null

  // 显示生效的截止日期（用户输入 > 预设）
  const effectiveDueDate = parsed?.dueDate || defaultDueDate

  return (
    <Modal open={open} onClose={onClose} title={t('quickAdd.title')}>
      {/* 来自日历的预设日期提示 */}
      {defaultDueDate && (
        <div className="mb-3 flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-50 dark:bg-blue-900/30 text-xs text-blue-600 dark:text-blue-400">
          <span>📅</span>
          <span>{t('quickAdd.presetDate', { date: defaultDueDate })}</span>
        </div>
      )}
      <div className="space-y-4">
        {/* 输入框 */}
        <div className="relative">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('quickAdd.placeholder')}
            className="w-full h-11 px-4 pr-10 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Zap
            size={16}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300"
          />
        </div>

        {/* 语法提示预览 */}
        <AnimatePresence>
          {parsed && parsed.title && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="text-xs text-gray-500 space-y-1 overflow-hidden"
            >
              <p>
                <span className="text-gray-400">{t('quickAdd.preview.title')}</span> {parsed.title}
              </p>
              {parsed.tags.length > 0 && (
                <p>
                  <span className="text-gray-400">{t('quickAdd.preview.tags')}</span>{' '}
                  {parsed.tags.map((t) => `#${t}`).join(' ')}
                </p>
              )}
              {parsed.dueDate && (
                <p>
                  <span className="text-gray-400">{t('quickAdd.preview.date')}</span> {parsed.dueDate}
                </p>
              )}
              {parsed.priority && (
                <p>
                  <span className="text-gray-400">{t('quickAdd.preview.priority')}</span> {parsed.priority}
                </p>
              )}
              {parsed.quadrant && (
                <p>
                  <span className="text-gray-400">{t('quickAdd.preview.quadrant')}</span>{' '}
                  {t(`quadrant.${parsed.quadrant}.title`)}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 象限选择 */}
        <div>
          <label className="text-xs text-gray-500 mb-1.5 block">{t('quickAdd.targetQuadrant')}</label>
          <div className="grid grid-cols-4 gap-2">
            {QUADRANT_ORDER.map((q) => (
              <button
                key={q}
                onClick={() => setSelectedQuadrant(q)}
                className={clsx(
                  'flex flex-col items-center gap-1 p-2 rounded-lg border text-xs transition-all',
                  selectedQuadrant === q
                    ? 'ring-2 ring-offset-1'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                )}
                style={{
                  borderColor: QUADRANTS[q].borderColor,
                  ...(selectedQuadrant === q && {
                    backgroundColor: QUADRANTS[q].bgColor,
                    // @ts-ignore ring color
                    '--tw-ring-color': QUADRANTS[q].color
                  })
                }}
              >
                <span>{QUADRANTS[q].icon}</span>
                <span className="text-[10px] text-gray-500">{q}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="h-9 px-4 text-sm rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
          >
            {t('quickAdd.cancel')}
          </button>
          <button
            onClick={handleSubmit}
            disabled={!input.trim()}
            className="h-9 px-4 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none transition-colors"
          >
            {t('quickAdd.submit')}
          </button>
        </div>
      </div>
    </Modal>
  )
}
