import { create } from 'zustand'
import type { Settings } from '@shared/types'
import { DEFAULT_SETTINGS } from '@shared/types'

interface SettingsState {
  settings: Settings
  isLoaded: boolean

  // 初始化
  loadSettings: () => Promise<void>

  // 更新
  updateSettings: (updates: Partial<Settings>) => void
  updateTheme: (theme: Settings['theme']) => void
  updateLanguage: (language: Settings['language']) => void
  toggleAlwaysOnTop: () => void
  resetSettings: () => void
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isLoaded: false,

  loadSettings: async () => {
    try {
      const settings = await window.api.settings.get()
      set({ settings, isLoaded: true })

      // 应用主题
      applyTheme(settings.theme)
    } catch (error) {
      console.error('加载设置失败:', error)
      set({ isLoaded: true })
    }
  },

  updateSettings: (updates: Partial<Settings>) => {
    const newSettings = { ...get().settings, ...updates }
    set({ settings: newSettings })
  },

  updateTheme: (theme: Settings['theme']) => {
    const newSettings = { ...get().settings, theme }
    set({ settings: newSettings })
    applyTheme(theme)
  },

  updateLanguage: (language: Settings['language']) => {
    const newSettings = { ...get().settings, language }
    set({ settings: newSettings })
  },

  toggleAlwaysOnTop: () => {
    const { settings } = get()
    const alwaysOnTop = !settings.window.alwaysOnTop
    const newSettings = {
      ...settings,
      window: { ...settings.window, alwaysOnTop }
    }
    set({ settings: newSettings })
    window.api.window.setAlwaysOnTop(alwaysOnTop)
  },

  resetSettings: () => {
    set({ settings: DEFAULT_SETTINGS })
    applyTheme(DEFAULT_SETTINGS.theme)
  }
}))

/**
 * 应用主题到 document
 */
function applyTheme(theme: Settings['theme']): void {
  const root = document.documentElement
  if (theme === 'dark') {
    root.classList.add('dark')
  } else if (theme === 'light') {
    root.classList.remove('dark')
  } else {
    // system
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    root.classList.toggle('dark', prefersDark)
  }
}
