import type { QuadrantType } from '@shared/types'
import { QUADRANTS } from '@/lib/constants'
import { useI18n } from '@/hooks/useI18n'
import { clsx } from 'clsx'

interface QuadrantHeaderProps {
  quadrant: QuadrantType
  taskCount: number
  doneCount: number
}

export function QuadrantHeader({ quadrant, taskCount, doneCount }: QuadrantHeaderProps): JSX.Element {
  const config = QUADRANTS[quadrant]
  const { t } = useI18n()

  return (
    <div className="flex items-center justify-between px-3 py-2">
      <div className="flex items-center gap-2">
        <span className="text-base">{config.icon}</span>
        <h3
          className="text-sm font-semibold"
          style={{ color: config.textColor }}
        >
          {t(`quadrant.${quadrant}.title`)}
        </h3>
        <span className="text-xs text-gray-400 font-medium">
          {doneCount}/{taskCount}
        </span>
      </div>
      <span
        className={clsx(
          'text-[10px] px-1.5 py-0.5 rounded-full font-medium',
          'bg-white/60 dark:bg-gray-800/60'
        )}
        style={{ color: config.color }}
      >
        {t(`quadrant.${quadrant}.desc`)}
      </span>
    </div>
  )
}
