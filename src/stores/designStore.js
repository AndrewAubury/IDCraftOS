import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

const defaultCardSpecs = {
  width: 86, // mm (CR80)
  height: 54, // mm (CR80)
  orientation: 'portrait',
  bleed: 3, // mm
  dpi: 300,
  zoom: 1,
  pan: { x: 0, y: 0 }
}

const useDesignStore = create(
  devtools(
    (set, get) => ({
      // Canvas state
      canvas: null,
      canvasRef: null,
      
      // Card specifications
      cardSpecs: { ...defaultCardSpecs },
      
      // Current side (front/back)
      currentSide: 'front',
      
      // Elements
      elements: [],
      selectedElementIds: [],
      
      // History for undo/redo
      history: {
        past: [],
        present: { elements: [], cardSpecs: { ...defaultCardSpecs } },
        future: []
      },
      
      // Grid and guides
      showGrid: true,
      showGuides: true,
      snapToGrid: true,
      gridSize: 1, // mm
      guides: { horizontal: [], vertical: [] },
      
      // Visual features
      showChip: false,
      chipPosition: 'top-left',
      showMagstripe: false,
      
      // Layers
      layers: [
        { id: 'background', name: 'Background', locked: true, visible: true },
        { id: 'content', name: 'Content', locked: false, visible: true },
        { id: 'overlays', name: 'Overlays', locked: false, visible: true }
      ],
      activeLayer: 'content',
      
      // Placeholders
      placeholders: {},
      exampleValues: {},
      
      // Actions
      setCanvas: (canvas) => set({ canvas }),
      setCanvasRef: (ref) => set({ canvasRef: ref }),
      
      setCardSpecs: (specs) => set((state) => ({
        cardSpecs: { ...state.cardSpecs, ...specs }
      })),
      
      setCurrentSide: (side) => set({ currentSide: side }),
      
      setElements: (elements) => set({ elements }),
      
      addElement: (element) => set((state) => ({
        elements: [...state.elements, element]
      })),
      
      updateElement: (id, updates) => set((state) => ({
        elements: state.elements.map((el) =>
          el.id === id ? { ...el, ...updates } : el
        )
      })),
      
      removeElement: (id) => set((state) => ({
        elements: state.elements.filter((el) => el.id !== id),
        selectedElementIds: state.selectedElementIds.filter((sid) => sid !== id)
      })),
      
      setSelectedElementIds: (ids) => set({ selectedElementIds: ids }),
      
      selectElement: (id, additive = false) => set((state) => ({
        selectedElementIds: additive
          ? [...state.selectedElementIds, id]
          : [id]
      })),
      
      deselectAll: () => set({ selectedElementIds: [] }),
      
      // History actions
      saveState: () => {
        const state = get()
        const currentState = {
          elements: JSON.parse(JSON.stringify(state.elements)),
          cardSpecs: { ...state.cardSpecs }
        }
        
        set((state) => ({
          history: {
            past: [...state.history.past, state.history.present],
            present: currentState,
            future: []
          }
        }))
      },
      
      undo: () => set((state) => {
        if (state.history.past.length === 0) return state
        
        const previous = state.history.past[state.history.past.length - 1]
        const newPast = state.history.past.slice(0, -1)
        
        return {
          elements: previous.elements,
          cardSpecs: previous.cardSpecs,
          history: {
            past: newPast,
            present: previous,
            future: [state.history.present, ...state.history.future]
          }
        }
      }),
      
      redo: () => set((state) => {
        if (state.history.future.length === 0) return state
        
        const next = state.history.future[0]
        const newFuture = state.history.future.slice(1)
        
        return {
          elements: next.elements,
          cardSpecs: next.cardSpecs,
          history: {
            past: [...state.history.past, state.history.present],
            present: next,
            future: newFuture
          }
        }
      }),
      
      // Grid and guides
      setShowGrid: (show) => set({ showGrid: show }),
      setShowGuides: (show) => set({ showGuides: show }),
      setSnapToGrid: (snap) => set({ snapToGrid: snap }),
      setGridSize: (size) => set({ gridSize: size }),
      
      addGuide: (type, position) => set((state) => ({
        guides: {
          ...state.guides,
          [type]: [...state.guides[type], position].sort((a, b) => a - b)
        }
      })),
      
      removeGuide: (type, position) => set((state) => ({
        guides: {
          ...state.guides,
          [type]: state.guides[type].filter((p) => p !== position)
        }
      })),
      
      // Visual features
      setShowChip: (show) => set({ showChip: show }),
      setChipPosition: (pos) => set({ chipPosition: pos }),
      setShowMagstripe: (show) => set({ showMagstripe: show }),
      
      // Layers
      setActiveLayer: (layer) => set({ activeLayer: layer }),
      toggleLayerVisibility: (layerId) => set((state) => ({
        layers: state.layers.map((l) =>
          l.id === layerId ? { ...l, visible: !l.visible } : l
        )
      })),
      toggleLayerLock: (layerId) => set((state) => ({
        layers: state.layers.map((l) =>
          l.id === layerId ? { ...l, locked: !l.locked } : l
        )
      })),
      
      // Placeholders
      setPlaceholders: (placeholders) => set({ placeholders }),
      addPlaceholder: (key, config) => set((state) => ({
        placeholders: { ...state.placeholders, [key]: config }
      })),
      removePlaceholder: (key) => set((state) => {
        const { [key]: _, ...rest } = state.placeholders
        return { placeholders: rest }
      }),
      
      setExampleValues: (values) => set({ exampleValues: values }),
      setExampleValue: (key, value) => set((state) => ({
        exampleValues: { ...state.exampleValues, [key]: value }
      })),
      
      // Reset
      reset: () => set({
        elements: [],
        selectedElementIds: [],
        history: {
          past: [],
          present: { elements: [], cardSpecs: { ...defaultCardSpecs } },
          future: []
        },
        placeholders: {},
        exampleValues: {}
      }),
      
      // Load from template
      loadFromTemplate: (template) => {
        const designData = template.design_data || {}
        const side = designData.front || { elements: [] }
        
        set({
          cardSpecs: {
            width: template.width_mm || 86,
            height: template.height_mm || 54,
            orientation: template.orientation || 'portrait',
            bleed: template.bleed_mm || 3,
            dpi: template.dpi || 300,
            zoom: 1,
            pan: { x: 0, y: 0 }
          },
          elements: side.elements || [],
          placeholders: template.placeholders || {},
          showChip: designData.frontFeatures?.chip?.enabled || false,
          chipPosition: designData.frontFeatures?.chip?.position || 'top-left',
          showMagstripe: designData.back?.visualFeatures?.magstripe?.enabled || false,
          currentSide: 'front',
          selectedElementIds: [],
          history: {
            past: [],
            present: { 
              elements: side.elements || [], 
              cardSpecs: {
                width: template.width_mm || 86,
                height: template.height_mm || 54
              }
            },
            future: []
          }
        })
      }
    }),
    { name: 'idcraft-design' }
  )
)

export default useDesignStore
