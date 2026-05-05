import { forwardRef } from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs) {
  return twMerge(clsx(inputs))
}

const Input = forwardRef(({
  label,
  error,
  helper,
  className,
  containerClassName,
  type = 'text',
  ...props
}, ref) => {
  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      {label && (
        <label className="text-sm font-medium text-gray-300">
          {label}
        </label>
      )}
      <input
        ref={ref}
        type={type}
        className={cn(
          'w-full px-3 py-2 bg-dark-100 border border-gray-700 rounded-md text-white',
          'placeholder-gray-500',
          'focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          className
        )}
        {...props}
      />
      {error && (
        <span className="text-sm text-red-400">{error}</span>
      )}
      {helper && !error && (
        <span className="text-sm text-gray-500">{helper}</span>
      )}
    </div>
  )
})

Input.displayName = 'Input'

export default Input
