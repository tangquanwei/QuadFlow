import { useMemo } from 'react'
import { useTaskStore } from '@/stores/useTaskStore'
import { QUADRANTS, QUADRANT_ORDER } from '@/lib/constants'
import { useI18n } from '@/hooks/useI18n'

export function StatsPage(): JSX.Element {
  const { t } = useI18n()
  const allTasks = useTaskStore((s) => s.tasks)
  const tasks = useMemo(() => allTasks.filter((t) => !t.deletedAt), [allTasks])

  const total = tasks.length
  const doneCount = tasks.filter((t) => t.status === 'done').length
  const todoCount = tasks.filter((t) => t.status === 'todo').length
  const inProgressCount = tasks.filter((t) => t.status === 'in_progress').length

  const quadrantStats = QUADRANT_ORDER.map((q) => {
    const qTasks = tasks.filter((t) => t.quadrant === q)
    const done = qTasks.filter((t) => t.status === 'done').length
    return {
      quadrant: q,
      total: qTasks.length,
      done,
      percentage: total > 0 ? Math.round((qTasks.length / total) * 100) : 0
    }
  })

  return (
    <div className="max-w-3xl mx-auto px-6 py-6 space-y-6">
      <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        {t('stats.title')}
      </h1>

      {/* 概览卡片 */}
      <div className="grid grid-cols-4 gap-3">
        <StatCard label={t('stats.total')} value={total} color="#3B82F6" />
        <StatCard label={t('stats.todo')} value={todoCount} color="#6B7280" />
        <StatCard label={t('stats.inProgress')} value={inProgressCount} color="#F59E0B" />
        <StatCard label={t('stats.done')} value={doneCount} color="#10B981" />
      </div>

      {/* 象限分布 */}
      <div>
        <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          {t('stats.quadrantDistribution')}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {quadrantStats.map((stat) => {
            const config = QUADRANTS[stat.quadrant]
            return (
              <div
                key={stat.quadrant}
                className="p-4 rounded-xl border"
                style={{
                  backgroundColor: config.bgColor + '30',
                  borderColor: config.borderColor
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span>{config.icon}</span>
                    <span
                      className="text-sm font-medium"
                      style={{ color: config.textColor }}
                    >
                      {t(`quadrant.${stat.quadrant}.title`)}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">{stat.percentage}%</span>
                </div>
                {/* 进度条 */}
                <div className="h-2 bg-white/60 dark:bg-gray-700/60 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: stat.total > 0 ? `${(stat.done / stat.total) * 100}%` : '0%',
                      backgroundColor: config.color
                    }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-gray-500">
                  <span>{t('stats.tasks', { count: stat.total })}</span>
                  <span>{t('stats.doneCount', { count: stat.done })}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 完成率 */}
      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          {t('stats.completionRate')}
        </h2>
        <div className="flex items-center gap-4">
          <div className="relative w-24 h-24">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-gray-200 dark:text-gray-700"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#10B981"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${total > 0 ? (doneCount / total) * 264 : 0} 264`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold text-gray-800 dark:text-gray-200">
                {total > 0 ? Math.round((doneCount / total) * 100) : 0}%
              </span>
            </div>
          </div>
          <div className="text-sm text-gray-500 space-y-1">
            <p>{t('stats.completionDesc', { done: doneCount, total })}</p>
            <p className="text-xs text-gray-400">
              {doneCount > 0
                ? t('stats.keepGoing')
                : t('stats.startNow')}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  color
}: {
  label: string
  value: number
  color: string
}): JSX.Element {
  return (
    <div className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-2xl font-bold" style={{ color }}>
        {value}
      </p>
    </div>
  )
}
