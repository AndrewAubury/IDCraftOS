import { useState, useRef, useEffect } from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs) {
  return twMerge(clsx(inputs))
}

const PRESET_COLORS = [
  '#000000', '#ffffff', '#ef4444', '#f97316', '#f59e0b',
  '#84cc16', '#22c55e', '#10b981', '#14b8a6', '#06b6d4',
  '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7',
  '#d946ef', '#ec4899', '#f43f5e', '#78716c', '#374151'
]

const ColorPicker = ({
  value = '#000000',
  onChange,
  label,
  className,
  showPresets = true
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [localValue, setLocalValue] = useState(value)
  const containerRef = useRef(null)
  
  useEffect(() => {
    setLocalValue(value)
  }, [value])
  
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])
  
  const handleChange = (newValue) => {
    setLocalValue(newValue)
    onChange?.(newValue)
  }
  
  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-1.5">
          {label}
        </label>
      )}
      
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 w-full px-3 py-2 bg-dark-100 border border-gray-700 rounded-md',
          'hover:border-gray-600 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
        )}
      >
        <div
          className="w-6 h-6 rounded border border-gray-600"
          style={{ backgroundColor: localValue }}
        />
        <span className="flex-1 text-left text-sm text-gray-300 font-mono">
          {localValue.toUpperCase()}
        </span>
      </button>
      
      {isOpen && (
        <div className="absolute z-50 top-full left-0 mt-2 p-3 bg-dark-100 border border-gray-700 rounded-lg shadow-xl">
          {/* Color input */}
          <div className="flex items-center gap-2 mb-3">
            <input
              type="color"
              value={localValue}
              onChange={(e) => handleChange(e.target.value)}
              className="w-10 h-10 p-0 border-0 rounded cursor-pointer bg-transparent"
            />
            <input
              type="text"
              value={localValue}
              onChange={(e) => handleChange(e.target.value)}
              className="flex-1 px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm font-mono uppercase"
              placeholder="#000000"
            />
          </div>
          
          {/* Presets */}
          {showPresets && (
            <div className="grid grid-cols-5 gap-1.5">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => handleChange(color)}
                  className={cn(
                    'w-7 h-7 rounded border border-gray-600 hover:scale-110 transition-transform',
                    localValue === color && 'ring-2 ring-primary-500 ring-offset-1 ring-offset-dark-100'
                  )}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ColorPicker
