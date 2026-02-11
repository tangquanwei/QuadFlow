import { useEffect } from 'react'
import { Toaster } from 'sonner'
import { Layout } from '@/components/layout/Layout'
import { useTaskStore } from '@/stores/useTaskStore'
import { useSettingsStore } from '@/stores/useSettingsStore'
import { useAutoSave } from '@/hooks/useAutoSave'
import { useKeyboard } from '@/hooks/useKeyboard'
import { useI18n } from '@/hooks/useI18n'

export default function App(): JSX.Element {
  const { t } = useI18n()
  const loadTasks = useTaskStore((s) => s.loadTasks)
  const loadSettings = useSettingsStore((s) => s.loadSettings)
  const isTasksLoaded = useTaskStore((s) => s.isLoaded)
  const isSettingsLoaded = useSettingsStore((s) => s.isLoaded)

  // 初始化加载
  useEffect(() => {
    loadTasks()
    loadSettings()
  }, [loadTasks, loadSettings])

  // 自动保存
  useAutoSave()

  // 全局快捷键
  useKeyboard([
    {
      key: 'n',
      ctrl: true,
      handler: () => {
        // 触发快速添加（通过自定义事件通知 Layout）
        window.dispatchEvent(new CustomEvent('quickadd'))
      }
    }
  ])

  // 加载中状态
  if (!isTasksLoaded || !isSettingsLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-gray-900">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-400">{t('common.loading')}</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Layout />
      <Toaster
        position="bottom-right"
        richColors
        toastOptions={{
          className: 'text-sm'
        }}
      />
    </>
  )
}
