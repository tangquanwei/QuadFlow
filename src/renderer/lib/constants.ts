import type { QuadrantType } from '@shared/types'

export interface QuadrantConfig {
  id: QuadrantType
  title: string
  titleEn: string
  description: string
  descriptionEn: string
  color: string
  bgColor: string
  borderColor: string
  textColor: string
  icon: string
}

// 四象限配置
export const QUADRANTS: Record<QuadrantType, QuadrantConfig> = {
  Q1: {
    id: 'Q1',
    title: '重要且紧急',
    titleEn: 'Important & Urgent',
    description: '立即处理，目标：减少',
    descriptionEn: 'Do it now. Goal: Reduce',
    color: '#EF4444',
    bgColor: '#FEE2E2',
    borderColor: '#FCA5A5',
    textColor: '#991B1B',
    icon: '🔴'
  },
  Q2: {
    id: 'Q2',
    title: '重要但不紧急',
    titleEn: 'Important & Not Urgent',
    description: '计划执行，目标：增加',
    descriptionEn: 'Plan & invest. Goal: Increase',
    color: '#10B981',
    bgColor: '#D1FAE5',
    borderColor: '#6EE7B7',
    textColor: '#065F46',
    icon: '🟢'
  },
  Q3: {
    id: 'Q3',
    title: '不重要但紧急',
    titleEn: 'Not Important & Urgent',
    description: '委托或减少',
    descriptionEn: 'Delegate or minimize',
    color: '#F59E0B',
    bgColor: '#FEF3C7',
    borderColor: '#FCD34D',
    textColor: '#92400E',
    icon: '🟡'
  },
  Q4: {
    id: 'Q4',
    title: '不重要不紧急',
    titleEn: 'Not Important & Not Urgent',
    description: '尽量避免',
    descriptionEn: 'Avoid if possible',
    color: '#6B7280',
    bgColor: '#F3F4F6',
    borderColor: '#D1D5DB',
    textColor: '#374151',
    icon: '⚪'
  }
}

export const QUADRANT_ORDER: QuadrantType[] = ['Q1', 'Q2', 'Q3', 'Q4']

// 优先级配置
export const PRIORITY_CONFIG = {
  low: { label: '低', labelEn: 'Low', color: '#6B7280' },
  medium: { label: '中', labelEn: 'Medium', color: '#3B82F6' },
  high: { label: '高', labelEn: 'High', color: '#F59E0B' },
  urgent: { label: '紧急', labelEn: 'Urgent', color: '#EF4444' }
} as const

// 状态配置
export const STATUS_CONFIG = {
  todo: { label: '待办', labelEn: 'To Do' },
  in_progress: { label: '进行中', labelEn: 'In Progress' },
  done: { label: '已完成', labelEn: 'Done' },
  archived: { label: '已归档', labelEn: 'Archived' }
} as const
