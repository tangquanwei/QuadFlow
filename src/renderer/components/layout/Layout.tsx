import { useState, useCallback } from 'react'
import { TitleBar } from './TitleBar'
import { Sidebar, type SidebarView } from './Sidebar'
import { QuadrantBoard } from '@/components/board/QuadrantBoard'
import { CalendarPage } from '@/components/calendar/CalendarPage'
import { StatsPage } from '@/components/stats/StatsPage'
import { SettingsPage } from '@/components/settings/SettingsPage'
import { TrashPage } from '@/components/task/TrashPage'
import { TaskQuickAdd } from '@/components/task/TaskQuickAdd'
import { useTaskStore } from '@/stores/useTaskStore'

export function Layout(): JSX.Element {
  const [activeView, setActiveView] = useState<SidebarView>('board')
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const trashedCount = useTaskStore((s) => s.trashedTasks.length)

  const handleQuickAdd = useCallback(() => {
    setQuickAddOpen(true)
  }, [])

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-900">
      <TitleBar />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeView={activeView}
          onViewChange={setActiveView}
          onQuickAdd={handleQuickAdd}
          trashedCount={trashedCount}
        />

        <main className="flex-1 overflow-auto">
          {activeView === 'board' && <QuadrantBoard />}
          {activeView === 'calendar' && <CalendarPage />}
          {activeView === 'stats' && <StatsPage />}
          {activeView === 'settings' && <SettingsPage />}
          {activeView === 'trash' && <TrashPage />}
        </main>
      </div>

      {/* 快速添加弹窗 */}
      <TaskQuickAdd open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
    </div>
  )
}
