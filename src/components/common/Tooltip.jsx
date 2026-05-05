import { useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs) {
  return twMerge(clsx(inputs))
}

const Tooltip = ({
  children,
  content,
  placement = 'top',
  delay = 200
}) => {
  const [isVisible, setIsVisible] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const targetRef = useRef(null)
  const timerRef = useRef(null)
  
  const showTooltip = () => {
    if (targetRef.current) {
      const rect = targetRef.current.getBoundingClientRect()
      const placements = {
        top: { x: rect.left + rect.width / 2, y: rect.top },
        bottom: { x: rect.left + rect.width / 2, y: rect.bottom },
        left: { x: rect.left, y: rect.top + rect.height / 2 },
        right: { x: rect.right, y: rect.top + rect.height / 2 }
      }
      setPosition(placements[placement])
    }
    
    timerRef.current = setTimeout(() => {
      setIsVisible(true)
    }, delay)
  }
  
  const hideTooltip = () => {
    clearTimeout(timerRef.current)
    setIsVisible(false)
  }
  
  const placementClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2'
  }
  
  const arrowClasses = {
    top: 'top-full left-1/2 -translate-x-1/2 -mt-1 border-t-gray-800',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 -mb-1 border-b-gray-800',
    left: 'left-full top-1/2 -translate-y-1/2 -ml-1 border-l-gray-800',
    right: 'right-full top-1/2 -translate-y-1/2 -mr-1 border-r-gray-800'
  }
  
  return (
    <>
      <div
        ref={targetRef}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        className="inline-flex"
      >
        {children}
      </div>
      
      {isVisible && content && createPortal(
        <div
          className={cn(
            'fixed z-[9999] px-2 py-1 text-xs text-white bg-gray-800 rounded shadow-lg pointer-events-none',
            placementClasses[placement]
          )}
          style={{ left: position.x, top: position.y }}
        >
          {content}
          <span
            className={cn(
              'absolute w-2 h-2 bg-gray-800 rotate-45',
              arrowClasses[placement]
            )}
          />
        </div>,
        document.body
      )}
    </>
  )
}

export default Tooltip
