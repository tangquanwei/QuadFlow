import { useState, useCallback, useMemo } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import type { QuadrantType, Task } from '@shared/types'
import { QUADRANT_ORDER } from '@/lib/constants'
import { useTaskStore } from '@/stores/useTaskStore'
import { QuadrantZone } from './QuadrantZone'
import { TaskCard } from '@/components/task/TaskCard'
import { TaskDetail } from '@/components/task/TaskDetail'

export function QuadrantBoard(): JSX.Element {
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)

  const tasks = useTaskStore((s) => s.tasks)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const task = tasks.find((t) => t.id === event.active.id)
      if (task) setActiveTask(task)
    },
    [tasks]
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      setActiveTask(null)

      if (!over) return

      const taskId = active.id as string
      const task = useTaskStore.getState().getTaskById(taskId)
      if (!task) return

      // 判断目标是象限区域还是其他任务
      const currentTasks = useTaskStore.getState().tasks
      const targetQuadrant = QUADRANT_ORDER.includes(over.id as QuadrantType)
        ? (over.id as QuadrantType)
        : currentTasks.find((t) => t.id === over.id)?.quadrant

      if (!targetQuadrant) return

      // 如果移到了不同象限
      if (targetQuadrant !== task.quadrant) {
        useTaskStore.getState().moveToQuadrant(taskId, targetQuadrant)
      } else if (active.id !== over.id) {
        // 同象限内排序
        const quadrantTasks = currentTasks
          .filter((t) => t.quadrant === targetQuadrant && !t.deletedAt)
          .sort((a, b) => a.order - b.order)

        const oldIndex = quadrantTasks.findIndex((t) => t.id === active.id)
        const newIndex = quadrantTasks.findIndex((t) => t.id === over.id)

        if (oldIndex !== -1 && newIndex !== -1) {
          const reordered = [...quadrantTasks]
          const [moved] = reordered.splice(oldIndex, 1)
          reordered.splice(newIndex, 0, moved)
          useTaskStore.getState().reorderTasks(targetQuadrant, reordered.map((t) => t.id))
        }
      }
    },
    []
  )

  const handleTaskClick = useCallback((taskId: string) => {
    setSelectedTaskId(taskId)
  }, [])

  return (
    <div className="flex h-full">
      {/* 四象限网格 */}
      <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-3 p-3 min-h-0">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {QUADRANT_ORDER.map((q) => (
            <QuadrantZone
              key={q}
              quadrant={q}
              onTaskClick={handleTaskClick}
            />
          ))}

          <DragOverlay dropAnimation={null}>
            {activeTask ? (
              <TaskCard task={activeTask} isDragging />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* 右侧任务详情面板 */}
      <TaskDetail
        taskId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  )
}
