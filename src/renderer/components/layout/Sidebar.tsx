import { useState } from 'react'
import { clsx } from 'clsx'
import {
  LayoutGrid,
  BarChart3,
  CalendarDays,
  Settings,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Plus
} from 'lucide-react'
import { Tooltip } from '@/components/ui/Tooltip'
import { useI18n } from '@/hooks/useI18n'

export type SidebarView = 'board' | 'calendar' | 'stats' | 'settings' | 'trash'

interface SidebarProps {
  activeView: SidebarView
  onViewChange: (view: SidebarView) => void
  onQuickAdd: () => void
  trashedCount: number
}

const NAV_ITEMS: { id: SidebarView; icon: typeof LayoutGrid; labelKey: string }[] = [
  { id: 'board', icon: LayoutGrid, labelKey: 'sidebar.board' },
  { id: 'calendar', icon: CalendarDays, labelKey: 'sidebar.calendar' },
  { id: 'stats', icon: BarChart3, labelKey: 'sidebar.stats' },
  { id: 'settings', icon: Settings, labelKey: 'sidebar.settings' }
]

export function Sidebar({
  activeView,
  onViewChange,
  onQuickAdd,
  trashedCount
}: SidebarProps): JSX.Element {
  const { t } = useI18n()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={clsx(
        'flex flex-col h-full border-r border-gray-200 dark:border-gray-700',
        'bg-gray-50 dark:bg-gray-900 transition-all duration-200',
        collapsed ? 'w-14' : 'w-48'
      )}
    >
      {/* 快速添加按钮 */}
      <div className="p-2">
        <button
          onClick={onQuickAdd}
          className={clsx(
            'w-full flex items-center gap-2 rounded-lg',
            'bg-blue-600 text-white hover:bg-blue-700 transition-colors',
            'font-medium text-sm',
            collapsed ? 'justify-center h-10 w-10' : 'px-3 h-10'
          )}
        >
          <Plus size={18} />
          {!collapsed && <span>{t('sidebar.newTask')}</span>}
        </button>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 px-2 py-1 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const label = t(item.labelKey)
          return (
            <Tooltip key={item.id} content={label} side="right" delay={collapsed ? 100 : 800}>
              <button
                onClick={() => onViewChange(item.id)}
                className={clsx(
                  'w-full flex items-center gap-2.5 rounded-lg h-9 transition-colors',
                  collapsed ? 'justify-center px-0' : 'px-3',
                  activeView === item.id
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                )}
              >
                <item.icon size={18} />
                {!collapsed && <span className="text-sm">{label}</span>}
              </button>
            </Tooltip>
          )
        })}

        {/* 回收站 */}
        <Tooltip content={t('sidebar.trash')} side="right" delay={collapsed ? 100 : 800}>
          <button
            onClick={() => onViewChange('trash')}
            className={clsx(
              'w-full flex items-center gap-2.5 rounded-lg h-9 transition-colors',
              collapsed ? 'justify-center px-0' : 'px-3',
              activeView === 'trash'
                ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
            )}
          >
            <Trash2 size={18} />
            {!collapsed && (
              <span className="text-sm flex-1 text-left">
                {t('sidebar.trash')}
                {trashedCount > 0 && (
                  <span className="ml-1 text-xs text-gray-400">({trashedCount})</span>
                )}
              </span>
            )}
          </button>
        </Tooltip>
      </nav>

      {/* 折叠按钮 */}
      <div className="p-2 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center h-8 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-gray-800 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </aside>
  )
}
