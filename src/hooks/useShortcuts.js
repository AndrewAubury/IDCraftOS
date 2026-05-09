import { useEffect, useCallback } from 'react'
import useDesignStore from '../stores/designStore'

const useShortcuts = () => {
  const {
    undo,
    redo,
    saveState,
    selectedElementIds,
    removeElement,
    setCardSpecs,
    cardSpecs,
    showGrid,
    setShowGrid,
    showGuides,
    setShowGuides,
    currentSide,
    setCurrentSide,
    deselectAll
  } = useDesignStore()
  
  const handleKeyDown = useCallback((e) => {
    const isCtrl = e.ctrlKey || e.metaKey
    const isShift = e.shiftKey
    
    // Undo: Ctrl+Z
    if (isCtrl && e.key === 'z' && !isShift) {
      e.preventDefault()
      undo()
      return
    }
    
    // Redo: Ctrl+Y or Ctrl+Shift+Z
    if ((isCtrl && e.key === 'y') || (isCtrl && isShift && e.key === 'z')) {
      e.preventDefault()
      redo()
      return
    }
    
    // Save: Ctrl+S
    if (isCtrl && e.key === 's') {
      e.preventDefault()
      // Save is handled by the component
      return
    }
    
    // Print: Ctrl+P
    if (isCtrl && e.key === 'p') {
      e.preventDefault()
      // Print is handled by the component
      return
    }
    
    // Delete: Delete or Backspace key
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElementIds.length > 0) {
      // Don't delete if user is typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return
      }
      e.preventDefault()
      selectedElementIds.forEach((id) => removeElement(id))
      return
    }
    
    // Escape: Deselect all
    if (e.key === 'Escape') {
      e.preventDefault()
      deselectAll()
      return
    }
    
    // Zoom In: Ctrl++
    if (isCtrl && (e.key === '=' || e.key === '+')) {
      e.preventDefault()
      setCardSpecs({ zoom: Math.min(cardSpecs.zoom * 1.25, 4) })
      return
    }
    
    // Zoom Out: Ctrl+-
    if (isCtrl && e.key === '-') {
      e.preventDefault()
      setCardSpecs({ zoom: Math.max(cardSpecs.zoom / 1.25, 0.25) })
      return
    }
    
    // Reset Zoom: Ctrl+0
    if (isCtrl && e.key === '0') {
      e.preventDefault()
      setCardSpecs({ zoom: 1 })
      return
    }
    
    // Fit to Screen: Ctrl+1
    if (isCtrl && e.key === '1') {
      e.preventDefault()
      // Calculate fit zoom
      setCardSpecs({ zoom: 1 })
      return
    }
    
    // Toggle Grid: Ctrl+'
    if (isCtrl && e.key === "'") {
      e.preventDefault()
      setShowGrid(!showGrid)
      return
    }
    
    // Toggle Guides: Ctrl+;
    if (isCtrl && e.key === ';') {
      e.preventDefault()
      setShowGuides(!showGuides)
      return
    }
    
    // Toggle Side: Tab
    if (e.key === 'Tab') {
      e.preventDefault()
      setCurrentSide(currentSide === 'front' ? 'back' : 'front')
      return
    }
    
    // Nudge: Arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      // This would need to be handled by the canvas component
      // as it needs access to selected elements
      return
    }
  }, [
    undo,
    redo,
    saveState,
    selectedElementIds,
    removeElement,
    setCardSpecs,
    cardSpecs.zoom,
    showGrid,
    setShowGrid,
    showGuides,
    setShowGuides,
    currentSide,
    setCurrentSide,
    deselectAll
  ])
  
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}

export default useShortcuts
