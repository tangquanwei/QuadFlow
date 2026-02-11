import {
  format,
  formatDistanceToNow,
  isPast,
  isToday,
  isTomorrow,
  parseISO,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay as dateFnsIsSameDay,
  addMonths,
  subMonths
} from 'date-fns'
import { zhCN } from 'date-fns/locale'

/**
 * 格式化日期显示
 */
export function formatDate(dateStr: string | null): string {
  if (!dateStr) return ''
  const date = parseISO(dateStr)

  if (isToday(date)) return '今天'
  if (isTomorrow(date)) return '明天'

  return format(date, 'M月d日', { locale: zhCN })
}

/**
 * 格式化相对时间
 */
export function formatRelativeTime(dateStr: string): string {
  return formatDistanceToNow(parseISO(dateStr), { addSuffix: true, locale: zhCN })
}

/**
 * 判断是否已过期
 */
export function isOverdue(dateStr: string | null): boolean {
  if (!dateStr) return false
  return isPast(parseISO(dateStr)) && !isToday(parseISO(dateStr))
}

/**
 * 判断是否即将到期（24h 内）
 */
export function isDueSoon(dateStr: string | null): boolean {
  if (!dateStr) return false
  const date = parseISO(dateStr)
  if (isPast(date)) return false

  const diffMs = date.getTime() - Date.now()
  return diffMs <= 24 * 60 * 60 * 1000
}

/**
 * 解析自然语言日期（中文）
 */
export function parseNaturalDate(input: string): string | null {
  const today = new Date()

  if (input === '今天') {
    return format(today, 'yyyy-MM-dd')
  }
  if (input === '明天') {
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    return format(tomorrow, 'yyyy-MM-dd')
  }
  if (input === '后天') {
    const dayAfter = new Date(today)
    dayAfter.setDate(dayAfter.getDate() + 2)
    return format(dayAfter, 'yyyy-MM-dd')
  }

  // 匹配 "周X" / "周日"
  const weekDayMap: Record<string, number> = {
    周一: 1, 周二: 2, 周三: 3, 周四: 4, 周五: 5, 周六: 6, 周日: 0
  }
  if (weekDayMap[input] !== undefined) {
    const target = weekDayMap[input]
    const current = today.getDay()
    let diff = target - current
    if (diff <= 0) diff += 7
    const date = new Date(today)
    date.setDate(date.getDate() + diff)
    return format(date, 'yyyy-MM-dd')
  }

  // 匹配 "M月D日"
  const monthDayMatch = input.match(/^(\d{1,2})月(\d{1,2})日?$/)
  if (monthDayMatch) {
    const month = parseInt(monthDayMatch[1]) - 1
    const day = parseInt(monthDayMatch[2])
    const date = new Date(today.getFullYear(), month, day)
    if (date < today) {
      date.setFullYear(date.getFullYear() + 1)
    }
    return format(date, 'yyyy-MM-dd')
  }

  return null
}

// ── 日历工具函数 ──

/**
 * 获取某月的日历网格（含前后补位），返回 42 天（6 周 × 7 天）
 * 周一为一周的第一天
 */
export function getCalendarDays(year: number, month: number): Date[] {
  const monthStart = startOfMonth(new Date(year, month))
  const monthEnd = endOfMonth(monthStart)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })

  return eachDayOfInterval({ start: calStart, end: calEnd })
}

/**
 * 判断两个日期是否同一天
 */
export function isSameDay(a: Date, b: Date): boolean {
  return dateFnsIsSameDay(a, b)
}

/**
 * 判断日期是否属于指定月份
 */
export function isCurrentMonth(date: Date, year: number, month: number): boolean {
  return isSameMonth(date, new Date(year, month))
}

/**
 * 获取下一个月的 year, month
 */
export function getNextMonth(year: number, month: number): { year: number; month: number } {
  const next = addMonths(new Date(year, month), 1)
  return { year: next.getFullYear(), month: next.getMonth() }
}

/**
 * 获取上一个月的 year, month
 */
export function getPrevMonth(year: number, month: number): { year: number; month: number } {
  const prev = subMonths(new Date(year, month), 1)
  return { year: prev.getFullYear(), month: prev.getMonth() }
}

/**
 * 格式化月份标题：2026年2月 / Feb 2026
 */
export function formatMonthTitle(year: number, month: number, lang: string): string {
  const date = new Date(year, month)
  if (lang === 'zh-CN') {
    return format(date, 'yyyy年M月', { locale: zhCN })
  }
  return format(date, 'MMMM yyyy')
}

/**
 * 格式化日期为 yyyy-MM-dd（用于和 task.dueDate 匹配）
 */
export function formatDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}
