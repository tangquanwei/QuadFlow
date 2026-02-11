import { Minus, Square, X } from 'lucide-react'
import { clsx } from 'clsx'

export function TitleBar(): JSX.Element {
  return (
    <div className="flex items-center justify-between h-8 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 select-none">
      {/* 左侧：可拖拽区域 + 标题 */}
      <div
        className="flex items-center gap-2 px-3 h-full flex-1"
        style={{ WebkitAppRegionDrag: 'drag' } as React.CSSProperties}
      >
        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wide">
          QuadFlow
        </span>
      </div>

      {/* 右侧：窗口控制按钮 */}
      <div
        className="flex items-center h-full"
        style={{ WebkitAppRegionDrag: 'no-drag' } as React.CSSProperties}
      >
        <WindowButton onClick={() => window.api.window.minimize()}>
          <Minus size={14} />
        </WindowButton>
        <WindowButton onClick={() => window.api.window.maximize()}>
          <Square size={11} />
        </WindowButton>
        <WindowButton
          onClick={() => window.api.window.close()}
          className="hover:bg-red-500 hover:text-white"
        >
          <X size={14} />
        </WindowButton>
      </div>
    </div>
  )
}

function WindowButton({
  onClick,
  children,
  className
}: {
  onClick: () => void
  children: React.ReactNode
  className?: string
}): JSX.Element {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'h-8 w-11 inline-flex items-center justify-center',
        'text-gray-500 dark:text-gray-400',
        'hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors',
        className
      )}
    >
      {children}
    </button>
  )
}
