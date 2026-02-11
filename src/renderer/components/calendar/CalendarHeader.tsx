import { ChevronLeft, ChevronRight, CalendarDays, CalendarPlus, CalendarClock } from 'lucide-react'
import { clsx } from 'clsx'
import { formatMonthTitle } from '@/lib/date'
import { useI18n } from '@/hooks/useI18n'
import { useSettingsStore } from '@/stores/useSettingsStore'

export type CalendarDisplayMode = 'dueDate' | 'createdAt' | 'updatedAt'

interface CalendarHeaderProps {
  year: number
  month: number
  displayMode: CalendarDisplayMode
  onDisplayModeChange: (mode: CalendarDisplayMode) => void
  onPrev: () => void
  onNext: () => void
  onToday: () => void
}

const DISPLAY_MODES: { id: CalendarDisplayMode; icon: typeof CalendarDays; labelKey: string }[] = [
  { id: 'dueDate', icon: CalendarDays, labelKey: 'calendar.mode.dueDate' },
  { id: 'createdAt', icon: CalendarPlus, labelKey: 'calendar.mode.createdAt' },
//   { id: 'updatedAt', icon: CalendarClock, labelKey: 'calendar.mode.updatedAt' }
]

export function CalendarHeader({
  year,
  month,
  displayMode,
  onDisplayModeChange,
  onPrev,
  onNext,
  onToday
}: CalendarHeaderProps): JSX.Element {
  const { t } = useI18n()
  const language = useSettingsStore((s) => s.settings.language)
  const title = formatMonthTitle(year, month, language)

  return (
    <div className="flex items-center justify-between px-6 py-4">
      <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        {t('calendar.title')}
      </h1>

      <div className="flex items-center gap-3">
        {/* 显示方式切换 */}
        <div className="flex items-center h-8 rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden">
          {DISPLAY_MODES.map((mode) => {
            const isActive = displayMode === mode.id
            const Icon = mode.icon
            return (
              <button
                key={mode.id}
                onClick={() => onDisplayModeChange(mode.id)}
                title={t(mode.labelKey)}
                className={clsx(
                  'flex items-center gap-1.5 h-full px-2.5 text-xs font-medium transition-colors',
                  'border-r border-gray-300 dark:border-gray-600 last:border-r-0',
                  isActive
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400'
                    : 'text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800'
                )}
              >
                <Icon size={14} />
                <span className="hidden sm:inline">{t(mode.labelKey)}</span>
              </button>
            )
          })}
        </div>

        <button
          onClick={onToday}
          className="h-8 px-3 text-xs font-medium rounded-lg border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          {t('calendar.today')}
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={onPrev}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="min-w-[120px] text-center text-sm font-medium text-gray-700 dark:text-gray-300">
            {title}
          </span>
          <button
            onClick={onNext}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
