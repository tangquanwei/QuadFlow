import { type ReactNode, useState, useRef, useEffect } from 'react'
import { clsx } from 'clsx'

interface TooltipProps {
  content: string
  children: ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
}

export function Tooltip({
  content,
  children,
  side = 'top',
  delay = 300
}: TooltipProps): JSX.Element {
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const show = (): void => {
    timerRef.current = setTimeout(() => setVisible(true), delay)
  }

  const hide = (): void => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setVisible(false)
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const sideClasses: Record<string, string> = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
    left: 'right-full top-1/2 -translate-y-1/2 mr-1.5',
    right: 'left-full top-1/2 -translate-y-1/2 ml-1.5'
  }

  return (
    <div className="relative inline-flex" onMouseEnter={show} onMouseLeave={hide}>
      {children}
      {visible && (
        <div
          className={clsx(
            'absolute z-50 px-2 py-1 text-xs font-medium whitespace-nowrap',
            'bg-gray-900 text-white rounded-md shadow-lg',
            'dark:bg-gray-100 dark:text-gray-900',
            'pointer-events-none animate-in fade-in-0 zoom-in-95 duration-100',
            sideClasses[side]
          )}
        >
          {content}
        </div>
      )}
    </div>
  )
}
