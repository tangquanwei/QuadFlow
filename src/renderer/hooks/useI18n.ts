import { useSettingsStore } from '@/stores/useSettingsStore'
import { t as translate, setLanguage } from '@/lib/i18n'
import { useEffect } from 'react'

/**
 * i18n hook - 返回 t 函数，语言切换时自动触发重渲染
 */
export function useI18n(): { t: typeof translate } {
  const language = useSettingsStore((s) => s.settings.language)

  useEffect(() => {
    setLanguage(language)
  }, [language])

  // 同步设置当前语言（保证首次渲染就是正确的）
  setLanguage(language)

  return { t: translate }
}
