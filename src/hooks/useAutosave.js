import { useEffect, useRef, useCallback } from 'react'
import useSettingsStore from '../stores/settingsStore'

const useAutosave = (saveFunction, deps = []) => {
  const { autosaveEnabled, autosaveInterval } = useSettingsStore()
  const timerRef = useRef(null)
  const lastSaveRef = useRef(Date.now())
  
  const save = useCallback(async () => {
    if (saveFunction) {
      await saveFunction()
      lastSaveRef.current = Date.now()
    }
  }, [saveFunction])
  
  useEffect(() => {
    if (!autosaveEnabled) return
    
    const interval = autosaveInterval || 30000
    
    timerRef.current = setInterval(() => {
      const timeSinceLastSave = Date.now() - lastSaveRef.current
      if (timeSinceLastSave >= interval) {
        save()
      }
    }, 5000) // Check every 5 seconds
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [autosaveEnabled, autosaveInterval, save])
  
  // Trigger save when dependencies change
  useEffect(() => {
    if (!autosaveEnabled) return
    
    // Debounced save
    const timeout = setTimeout(() => {
      save()
    }, 2000)
    
    return () => clearTimeout(timeout)
  }, deps)
  
  return { save }
}

export default useAutosave
