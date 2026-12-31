export const useTheme = () => {
  const theme = useState<'dark' | 'light'>('zenpoint-theme', () => 'dark')

  const applyTheme = (mode: 'dark' | 'light') => {
    if (import.meta.client) {
      const root = document.documentElement
      if (mode === 'dark') {
        root.classList.add('dark')
      } else {
        root.classList.remove('dark')
      }
      try {
        localStorage.setItem('zenpoint-theme', mode)
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
  }

  const initTheme = () => {
    if (!import.meta.client) return
    try {
      const saved = localStorage.getItem('zenpoint-theme')
      if (saved === 'light' || saved === 'dark') {
        theme.value = saved
      }
    } catch {
      // Keep default theme
    }
    applyTheme(theme.value)
  }

  const toggleTheme = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    applyTheme(theme.value)
  }

  return {
    theme,
    isDark: computed(() => theme.value === 'dark'),
    initTheme,
    toggleTheme,
  }
}
