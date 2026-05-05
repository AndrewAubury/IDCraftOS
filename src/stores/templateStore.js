import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useTemplateStore = create(
  persist(
    (set, get) => ({
      templates: [],
      currentTemplate: null,
      loading: false,
      error: null,
      
      // Actions
      setTemplates: (templates) => set({ templates }),
      setCurrentTemplate: (template) => set({ currentTemplate: template }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
      
      // CRUD Operations
      addTemplate: (template) => {
        set((state) => ({
          templates: [template, ...state.templates]
        }))
      },
      
      updateTemplate: (id, updates) => {
        set((state) => ({
          templates: state.templates.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
          currentTemplate: state.currentTemplate?.id === id 
            ? { ...state.currentTemplate, ...updates }
            : state.currentTemplate
        }))
      },
      
      removeTemplate: (id) => {
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
          currentTemplate: state.currentTemplate?.id === id ? null : state.currentTemplate
        }))
      },
      
      // Database operations
      loadTemplates: async () => {
        set({ loading: true, error: null })
        try {
          const templates = await window.electronAPI.templates.getAll()
          set({ templates, loading: false })
          return templates
        } catch (err) {
          set({ error: err.message, loading: false })
          throw err
        }
      },
      
      loadTemplate: async (id) => {
        set({ loading: true, error: null })
        try {
          const template = await window.electronAPI.templates.getById(id)
          // Parse JSON fields
          if (template) {
            template.design_data = JSON.parse(template.design_data)
            template.placeholders = JSON.parse(template.placeholders || '{}')
            template.tags = JSON.parse(template.tags || '[]')
          }
          set({ currentTemplate: template, loading: false })
          return template
        } catch (err) {
          set({ error: err.message, loading: false })
          throw err
        }
      },
      
      saveTemplate: async (data) => {
        set({ loading: true, error: null })
        try {
          const id = await window.electronAPI.templates.create(data)
          const newTemplate = { ...data, id }
          get().addTemplate(newTemplate)
          set({ loading: false })
          return id
        } catch (err) {
          set({ error: err.message, loading: false })
          throw err
        }
      },
      
      updateTemplateInDb: async (id, data) => {
        set({ loading: true, error: null })
        try {
          await window.electronAPI.templates.update(id, data)
          get().updateTemplate(id, data)
          set({ loading: false })
        } catch (err) {
          set({ error: err.message, loading: false })
          throw err
        }
      },
      
      deleteTemplate: async (id) => {
        set({ loading: true, error: null })
        try {
          await window.electronAPI.templates.delete(id)
          get().removeTemplate(id)
          set({ loading: false })
        } catch (err) {
          set({ error: err.message, loading: false })
          throw err
        }
      },
      
      exportTemplate: async (id) => {
        try {
          return await window.electronAPI.templates.export(id)
        } catch (err) {
          set({ error: err.message })
          throw err
        }
      },
      
      importTemplate: async () => {
        set({ loading: true, error: null })
        try {
          const id = await window.electronAPI.templates.import()
          if (id) {
            await get().loadTemplates()
          }
          set({ loading: false })
          return id
        } catch (err) {
          set({ error: err.message, loading: false })
          throw err
        }
      }
    }),
    {
      name: 'idcraft-templates',
      partialize: (state) => ({ currentTemplate: state.currentTemplate })
    }
  )
)

export default useTemplateStore
