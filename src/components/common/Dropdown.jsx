import { useState, useRef, useEffect, Children, cloneElement } from 'react'
import { ChevronDown } from 'lucide-react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs) {
  return twMerge(clsx(inputs))
}

const Dropdown = ({
  children,
  trigger,
  align = 'left',
  className
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  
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
  
  const alignClasses = {
    left: 'left-0',
    right: 'right-0',
    center: 'left-1/2 -translate-x-1/2'
  }
  
  return (
    <div ref={containerRef} className="relative inline-block">
      <div onClick={() => setIsOpen(!isOpen)}>
        {trigger}
      </div>
      
      {isOpen && (
        <div
          className={cn(
            'absolute z-50 top-full mt-1 min-w-[160px]',
            'bg-dark-100 border border-gray-700 rounded-lg shadow-xl py-1',
            alignClasses[align],
            className
          )}
        >
          {Children.map(children, (child) =>
            child ? cloneElement(child, { onClose: () => setIsOpen(false) }) : null
          )}
        </div>
      )}
    </div>
  )
}

const DropdownItem = ({
  children,
  onClick,
  onClose,
  icon: Icon,
  disabled,
  danger
}) => {
  return (
    <button
      onClick={(e) => {
        if (!disabled) {
          onClick?.(e)
          onClose?.()
        }
      }}
      disabled={disabled}
      className={cn(
        'w-full flex items-center gap-2 px-3 py-2 text-sm text-left',
        'hover:bg-dark-200 transition-colors',
        disabled && 'opacity-50 cursor-not-allowed',
        danger ? 'text-red-400 hover:text-red-300' : 'text-gray-300'
      )}
    >
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </button>
  )
}

const DropdownDivider = () => (
  <div className="my-1 border-t border-gray-700" />
)

Dropdown.Item = DropdownItem
Dropdown.Divider = DropdownDivider

export default Dropdown
