import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useSettingsStore = create(
  persist(
    (set, get) => ({
      // UI Settings
      theme: 'dark',
      sidebarCollapsed: false,
      
      // Canvas defaults
      defaultZoom: 1,
      defaultGridSize: 1,
      defaultShowGrid: true,
      defaultSnapToGrid: true,
      
      // Card defaults
      defaultCardSize: 'cr80',
      defaultOrientation: 'portrait',
      defaultDpi: 300,
      defaultBleed: 3,
      
      // Autosave
      autosaveEnabled: true,
      autosaveInterval: 30000, // 30 seconds
      
      // Print defaults
      defaultPrinter: null,
      defaultCopies: 1,
      
      // Recent files
      recentTemplates: [],
      maxRecentTemplates: 10,
      
      // Actions
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      
      setDefaultZoom: (zoom) => set({ defaultZoom: zoom }),
      setDefaultGridSize: (size) => set({ defaultGridSize: size }),
      setDefaultShowGrid: (show) => set({ defaultShowGrid: show }),
      setDefaultSnapToGrid: (snap) => set({ defaultSnapToGrid: snap }),
      
      setDefaultCardSize: (size) => set({ defaultCardSize: size }),
      setDefaultOrientation: (orientation) => set({ defaultOrientation: orientation }),
      setDefaultDpi: (dpi) => set({ defaultDpi: dpi }),
      setDefaultBleed: (bleed) => set({ defaultBleed: bleed }),
      
      setAutosaveEnabled: (enabled) => set({ autosaveEnabled: enabled }),
      setAutosaveInterval: (interval) => set({ autosaveInterval: interval }),
      
      setDefaultPrinter: (printer) => set({ defaultPrinter: printer }),
      setDefaultCopies: (copies) => set({ defaultCopies: copies }),
      
      addRecentTemplate: (templateId) => set((state) => {
        const filtered = state.recentTemplates.filter((id) => id !== templateId)
        return {
          recentTemplates: [templateId, ...filtered].slice(0, state.maxRecentTemplates)
        }
      }),
      
      removeRecentTemplate: (templateId) => set((state) => ({
        recentTemplates: state.recentTemplates.filter((id) => id !== templateId)
      })),
      
      // Load from database
      loadSettings: async () => {
        try {
          const settings = await window.electronAPI.settings.getAll()
          if (Object.keys(settings).length > 0) {
            set((state) => ({
              ...state,
              ...settings
            }))
          }
        } catch (err) {
          console.error('Failed to load settings:', err)
        }
      },
      
      saveSetting: async (key, value) => {
        try {
          await window.electronAPI.settings.set(key, value)
          set({ [key]: value })
        } catch (err) {
          console.error('Failed to save setting:', err)
        }
      }
    }),
    {
      name: 'idcraft-settings'
    }
  )
)

export default useSettingsStore
