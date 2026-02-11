import type { QuadrantType, TaskPriority } from '@shared/types'
import { parseNaturalDate } from './date'

export interface ParsedTaskInput {
  title: string
  tags: string[]
  dueDate: string | null
  priority: TaskPriority | null
  quadrant: QuadrantType | null
}

/**
 * 解析快速输入语法
 *
 * 语法规则：
 *   #标签名  → 添加标签
 *   @日期    → 设置截止日期（支持：今天/明天/周X/M月D日）
 *   !优先级  → 设置优先级（高/中/低/紧急）
 *   /Q1~Q4   → 指定象限
 *
 * 示例: "修复登录BUG #工作 @今天 !高 /Q1"
 */
export function parseTaskInput(raw: string): ParsedTaskInput {
  let text = raw.trim()
  const tags: string[] = []
  let dueDate: string | null = null
  let priority: TaskPriority | null = null
  let quadrant: QuadrantType | null = null

  // 解析标签 #tag
  const tagRegex = /#(\S+)/g
  let match: RegExpExecArray | null
  while ((match = tagRegex.exec(text)) !== null) {
    tags.push(match[1])
  }
  text = text.replace(tagRegex, '').trim()

  // 解析日期 @date
  const dateRegex = /@(\S+)/
  const dateMatch = text.match(dateRegex)
  if (dateMatch) {
    dueDate = parseNaturalDate(dateMatch[1])
    text = text.replace(dateRegex, '').trim()
  }

  // 解析优先级 !priority
  const priorityMap: Record<string, TaskPriority> = {
    '高': 'high',
    '中': 'medium',
    '低': 'low',
    '紧急': 'urgent',
    high: 'high',
    medium: 'medium',
    low: 'low',
    urgent: 'urgent'
  }
  const priorityRegex = /!(\S+)/
  const priorityMatch = text.match(priorityRegex)
  if (priorityMatch && priorityMap[priorityMatch[1]]) {
    priority = priorityMap[priorityMatch[1]]
    text = text.replace(priorityRegex, '').trim()
  }

  // 解析象限 /Q1~Q4
  const quadrantRegex = /\/(Q[1-4])/i
  const quadrantMatch = text.match(quadrantRegex)
  if (quadrantMatch) {
    quadrant = quadrantMatch[1].toUpperCase() as QuadrantType
    text = text.replace(quadrantRegex, '').trim()
  }

  // 清理多余空格
  const title = text.replace(/\s+/g, ' ').trim()

  return { title, tags, dueDate, priority, quadrant }
}
