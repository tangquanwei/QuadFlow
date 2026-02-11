import { useSettingsStore } from '@/stores/useSettingsStore'
import { useI18n } from '@/hooks/useI18n'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import type { Settings } from '@shared/types'
import { Sun, Moon, Monitor, Download, Upload } from 'lucide-react'
import { clsx } from 'clsx'
import { toast } from 'sonner'

export function SettingsPage(): JSX.Element {
  const { t } = useI18n()
  const { settings, updateTheme, updateLanguage, updateSettings, toggleAlwaysOnTop, resetSettings } =
    useSettingsStore()

  const handleExport = async (): Promise<void> => {
    try {
      const result = await window.api.data.exportJSON()
      if (result) {
        toast.success(t('settings.exportSuccess'))
      }
    } catch {
      toast.error(t('settings.exportFail'))
    }
  }

  const handleImport = async (): Promise<void> => {
    try {
      const result = await window.api.data.importJSON()
      if (result) {
        toast.success(t('settings.importSuccess'))
      }
    } catch {
      toast.error(t('settings.importFail'))
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-6 space-y-8">
      <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        {t('settings.title')}
      </h1>

      {/* 外观 */}
      <SettingSection title={t('settings.appearance')}>
        <SettingItem label={t('settings.theme')} description={t('settings.themeDesc')}>
          <div className="flex gap-2">
            {([
              { value: 'light', icon: Sun, labelKey: 'settings.themeLight' },
              { value: 'dark', icon: Moon, labelKey: 'settings.themeDark' },
              { value: 'system', icon: Monitor, labelKey: 'settings.themeSystem' }
            ] as const).map((opt) => (
              <button
                key={opt.value}
                onClick={() => updateTheme(opt.value)}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                  settings.theme === opt.value
                    ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'border-gray-200 dark:border-gray-600 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                )}
              >
                <opt.icon size={14} />
                {t(opt.labelKey)}
              </button>
            ))}
          </div>
        </SettingItem>

        <SettingItem label={t('settings.language')} description={t('settings.languageDesc')}>
          <Select
            value={settings.language}
            onChange={(e) => updateLanguage(e.target.value as Settings['language'])}
            options={[
              { value: 'zh-CN', label: '简体中文' },
              { value: 'en', label: 'English' }
            ]}
          />
        </SettingItem>
      </SettingSection>

      {/* 窗口 */}
      <SettingSection title={t('settings.window')}>
        <SettingItem label={t('settings.alwaysOnTop')} description={t('settings.alwaysOnTopDesc')}>
          <Toggle
            checked={settings.window.alwaysOnTop}
            onChange={toggleAlwaysOnTop}
          />
        </SettingItem>
        <SettingItem label={t('settings.minimizeToTray')} description={t('settings.minimizeToTrayDesc')}>
          <Toggle
            checked={settings.window.minimizeToTray}
            onChange={(checked) =>
              updateSettings({
                window: { ...settings.window, minimizeToTray: checked }
              })
            }
          />
        </SettingItem>
      </SettingSection>

      {/* 通知 */}
      <SettingSection title={t('settings.notifications')}>
        <SettingItem label={t('settings.enableNotifications')} description={t('settings.enableNotificationsDesc')}>
          <Toggle
            checked={settings.notifications.enabled}
            onChange={(checked) =>
              updateSettings({
                notifications: { ...settings.notifications, enabled: checked }
              })
            }
          />
        </SettingItem>
      </SettingSection>

      {/* 数据 */}
      <SettingSection title={t('settings.data')}>
        <div className="flex gap-3">
          <Button variant="secondary" size="sm" onClick={handleExport}>
            <Download size={14} />
            {t('settings.export')}
          </Button>
          <Button variant="secondary" size="sm" onClick={handleImport}>
            <Upload size={14} />
            {t('settings.import')}
          </Button>
        </div>
        <div className="mt-4">
          <Button variant="ghost" size="sm" onClick={resetSettings} className="text-red-500">
            {t('settings.reset')}
          </Button>
        </div>
      </SettingSection>
    </div>
  )
}

function SettingSection({
  title,
  children
}: {
  title: string
  children: React.ReactNode
}): JSX.Element {
  return (
    <section>
      <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

function SettingItem({
  label,
  description,
  children
}: {
  label: string
  description?: string
  children: React.ReactNode
}): JSX.Element {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-800 dark:text-gray-200">{label}</p>
        {description && (
          <p className="text-xs text-gray-400 mt-0.5">{description}</p>
        )}
      </div>
      <div className="flex-shrink-0 ml-4">{children}</div>
    </div>
  )
}

function Toggle({
  checked,
  onChange
}: {
  checked: boolean
  onChange: (checked: boolean) => void
}): JSX.Element {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={clsx(
        'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
        checked ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
      )}
    >
      <span
        className={clsx(
          'inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200 shadow-sm',
          checked ? 'translate-x-[18px]' : 'translate-x-[2px]'
        )}
      />
    </button>
  )
}
