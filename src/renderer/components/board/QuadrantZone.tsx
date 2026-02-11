import { useMemo } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { QuadrantType } from '@shared/types'
import { QUADRANTS } from '@/lib/constants'
import { useTaskStore } from '@/stores/useTaskStore'
import { useI18n } from '@/hooks/useI18n'
import { QuadrantHeader } from './QuadrantHeader'
import { TaskCard } from '@/components/task/TaskCard'
import { clsx } from 'clsx'

interface QuadrantZoneProps {
  quadrant: QuadrantType
  onTaskClick: (taskId: string) => void
}

export function QuadrantZone({ quadrant, onTaskClick }: QuadrantZoneProps): JSX.Element {
  const { t } = useI18n()
  const config = QUADRANTS[quadrant]
  const allTasks = useTaskStore((s) => s.tasks)
  const tasks = useMemo(
    () =>
      allTasks
        .filter((t) => t.quadrant === quadrant && !t.deletedAt)
        .sort((a, b) => a.order - b.order),
    [allTasks, quadrant]
  )
  const doneCount = useMemo(() => tasks.filter((t) => t.status === 'done').length, [tasks])
  const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks])

  const { setNodeRef, isOver } = useDroppable({ id: quadrant })

  return (
    <div
      ref={setNodeRef}
      className={clsx(
        'flex flex-col rounded-xl border transition-all duration-200',
        'min-h-0 overflow-hidden',
        isOver
          ? 'ring-2 ring-offset-1 scale-[1.01]'
          : ''
      )}
      style={{
        backgroundColor: config.bgColor + '40',
        borderColor: isOver ? config.color : config.borderColor
      }}
    >
      <QuadrantHeader
        quadrant={quadrant}
        taskCount={tasks.length}
        doneCount={doneCount}
      />

      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1.5">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={() => onTaskClick(task.id)}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="flex items-center justify-center h-20 text-xs text-gray-400">
            {t('quadrant.dropHint')}
          </div>
        )}
      </div>
    </div>
  )
}
