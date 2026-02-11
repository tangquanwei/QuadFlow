import type { Settings } from '@shared/types'

// 翻译字典类型
type TranslationDict = Record<string, string>

const zhCN: TranslationDict = {
  // 侧边栏
  'sidebar.board': '象限看板',
  'sidebar.stats': '统计分析',
  'sidebar.settings': '设置',
  'sidebar.trash': '回收站',
  'sidebar.newTask': '新建任务',

  // 象限
  'quadrant.Q1.title': '重要且紧急',
  'quadrant.Q1.desc': '立即处理，目标：减少',
  'quadrant.Q2.title': '重要但不紧急',
  'quadrant.Q2.desc': '计划执行，目标：增加',
  'quadrant.Q3.title': '不重要但紧急',
  'quadrant.Q3.desc': '委托或减少',
  'quadrant.Q4.title': '不重要不紧急',
  'quadrant.Q4.desc': '尽量避免',
  'quadrant.dropHint': '拖放任务到此处',

  // 优先级
  'priority.low': '低',
  'priority.medium': '中',
  'priority.high': '高',
  'priority.urgent': '紧急',

  // 状态
  'status.todo': '待办',
  'status.in_progress': '进行中',
  'status.done': '已完成',
  'status.archived': '已归档',

  // 任务详情
  'task.title': '任务标题',
  'task.description': '添加描述...',
  'task.quadrant': '象限',
  'task.priority': '优先级',
  'task.status': '状态',
  'task.dueDate': '截止日期',
  'task.tags': '标签',
  'task.addTag': '+ 标签',
  'task.subtasks': '子任务',
  'task.addSubtask': '添加子任务...',
  'task.delete': '删除',
  'task.createdAt': '创建于',
  'task.completedAt': '完成于',

  // 快速添加
  'quickAdd.title': '快速添加任务',
  'quickAdd.placeholder': '输入任务名称... 支持 #标签 @日期 !优先级 /Q1',
  'quickAdd.targetQuadrant': '目标象限',
  'quickAdd.cancel': '取消',
  'quickAdd.submit': '添加任务',
  'quickAdd.preview.title': '标题:',
  'quickAdd.preview.tags': '标签:',
  'quickAdd.preview.date': '日期:',
  'quickAdd.preview.priority': '优先级:',
  'quickAdd.preview.quadrant': '象限:',

  // 回收站
  'trash.title': '回收站',
  'trash.count': '{count} 个已删除任务',
  'trash.empty': '回收站是空的',
  'trash.emptyButton': '清空回收站',
  'trash.confirmTitle': '确认清空回收站',
  'trash.confirmMessage': '此操作将永久删除回收站中的所有 {count} 个任务，且无法恢复。',
  'trash.confirm': '确认清空',
  'trash.cancel': '取消',
  'trash.deletedAt': '删除于 {time}',
  'trash.restore': '恢复',
  'trash.permanentDelete': '永久删除',

  // 统计
  'stats.title': '统计分析',
  'stats.total': '总任务',
  'stats.todo': '待办',
  'stats.inProgress': '进行中',
  'stats.done': '已完成',
  'stats.quadrantDistribution': '象限分布',
  'stats.tasks': '{count} 个任务',
  'stats.doneCount': '{count} 已完成',
  'stats.completionRate': '完成率',
  'stats.completionDesc': '已完成 {done} / {total} 个任务',
  'stats.keepGoing': '继续保持！💪',
  'stats.startNow': '开始完成任务吧 ✨',

  // 设置
  'settings.title': '设置',
  'settings.appearance': '外观',
  'settings.theme': '主题',
  'settings.themeDesc': '选择应用的外观主题',
  'settings.themeLight': '浅色',
  'settings.themeDark': '深色',
  'settings.themeSystem': '跟随系统',
  'settings.language': '语言',
  'settings.languageDesc': '界面显示语言',
  'settings.window': '窗口',
  'settings.alwaysOnTop': '窗口置顶',
  'settings.alwaysOnTopDesc': '窗口始终在最前面显示',
  'settings.minimizeToTray': '最小化到托盘',
  'settings.minimizeToTrayDesc': '关闭窗口时最小化到系统托盘',
  'settings.notifications': '通知',
  'settings.enableNotifications': '启用通知',
  'settings.enableNotificationsDesc': '任务到期时发送系统通知',
  'settings.data': '数据管理',
  'settings.export': '导出数据',
  'settings.import': '导入数据',
  'settings.exportSuccess': '数据导出成功',
  'settings.exportFail': '数据导出失败',
  'settings.importSuccess': '数据导入成功，请重启应用',
  'settings.importFail': '数据导入失败',
  'settings.reset': '恢复默认设置',

  // 日历
  'sidebar.calendar': '日历',
  'calendar.title': '日历',
  'calendar.today': '今天',
  'calendar.weekdays': '一,二,三,四,五,六,日',
  'calendar.noTasks': '暂无任务',
  'calendar.moreTasks': '还有 {count} 个',
  'calendar.tasksOnDay': '{date} 的任务',
  'calendar.allDayTasks': '当日全部任务',
  'calendar.displayMode': '显示方式',
  'calendar.mode.dueDate': '截止日期',
  'calendar.mode.createdAt': '创建日期',
  'calendar.mode.updatedAt': '更新日期',
  'calendar.addTask': '添加任务',

  // 快速添加
  'quickAdd.presetDate': '将设为截止日期：{date}',

  // 通用
  'common.loading': '加载中...',
  'common.date.today': '今天',
  'common.date.tomorrow': '明天'
}

const en: TranslationDict = {
  // Sidebar
  'sidebar.board': 'Board',
  'sidebar.stats': 'Statistics',
  'sidebar.settings': 'Settings',
  'sidebar.trash': 'Trash',
  'sidebar.newTask': 'New Task',

  // Quadrants
  'quadrant.Q1.title': 'Important & Urgent',
  'quadrant.Q1.desc': 'Do it now. Goal: Reduce',
  'quadrant.Q2.title': 'Important & Not Urgent',
  'quadrant.Q2.desc': 'Plan & invest. Goal: Increase',
  'quadrant.Q3.title': 'Not Important & Urgent',
  'quadrant.Q3.desc': 'Delegate or minimize',
  'quadrant.Q4.title': 'Not Important & Not Urgent',
  'quadrant.Q4.desc': 'Avoid if possible',
  'quadrant.dropHint': 'Drop tasks here',

  // Priority
  'priority.low': 'Low',
  'priority.medium': 'Medium',
  'priority.high': 'High',
  'priority.urgent': 'Urgent',

  // Status
  'status.todo': 'To Do',
  'status.in_progress': 'In Progress',
  'status.done': 'Done',
  'status.archived': 'Archived',

  // Task detail
  'task.title': 'Task title',
  'task.description': 'Add description...',
  'task.quadrant': 'Quadrant',
  'task.priority': 'Priority',
  'task.status': 'Status',
  'task.dueDate': 'Due Date',
  'task.tags': 'Tags',
  'task.addTag': '+ Tag',
  'task.subtasks': 'Subtasks',
  'task.addSubtask': 'Add subtask...',
  'task.delete': 'Delete',
  'task.createdAt': 'Created',
  'task.completedAt': 'Completed',

  // Quick add
  'quickAdd.title': 'Quick Add Task',
  'quickAdd.placeholder': 'Task name... supports #tag @date !priority /Q1',
  'quickAdd.targetQuadrant': 'Target Quadrant',
  'quickAdd.cancel': 'Cancel',
  'quickAdd.submit': 'Add Task',
  'quickAdd.preview.title': 'Title:',
  'quickAdd.preview.tags': 'Tags:',
  'quickAdd.preview.date': 'Date:',
  'quickAdd.preview.priority': 'Priority:',
  'quickAdd.preview.quadrant': 'Quadrant:',

  // Trash
  'trash.title': 'Trash',
  'trash.count': '{count} deleted tasks',
  'trash.empty': 'Trash is empty',
  'trash.emptyButton': 'Empty Trash',
  'trash.confirmTitle': 'Confirm Empty Trash',
  'trash.confirmMessage': 'This will permanently delete all {count} tasks in trash. This action cannot be undone.',
  'trash.confirm': 'Confirm',
  'trash.cancel': 'Cancel',
  'trash.deletedAt': 'Deleted {time}',
  'trash.restore': 'Restore',
  'trash.permanentDelete': 'Delete permanently',

  // Stats
  'stats.title': 'Statistics',
  'stats.total': 'Total',
  'stats.todo': 'To Do',
  'stats.inProgress': 'In Progress',
  'stats.done': 'Done',
  'stats.quadrantDistribution': 'Quadrant Distribution',
  'stats.tasks': '{count} tasks',
  'stats.doneCount': '{count} done',
  'stats.completionRate': 'Completion Rate',
  'stats.completionDesc': 'Completed {done} / {total} tasks',
  'stats.keepGoing': 'Keep it up! 💪',
  'stats.startNow': 'Start completing tasks ✨',

  // Settings
  'settings.title': 'Settings',
  'settings.appearance': 'Appearance',
  'settings.theme': 'Theme',
  'settings.themeDesc': 'Choose the app theme',
  'settings.themeLight': 'Light',
  'settings.themeDark': 'Dark',
  'settings.themeSystem': 'System',
  'settings.language': 'Language',
  'settings.languageDesc': 'Display language',
  'settings.window': 'Window',
  'settings.alwaysOnTop': 'Always on Top',
  'settings.alwaysOnTopDesc': 'Keep window above all other windows',
  'settings.minimizeToTray': 'Minimize to Tray',
  'settings.minimizeToTrayDesc': 'Minimize to system tray when closing',
  'settings.notifications': 'Notifications',
  'settings.enableNotifications': 'Enable Notifications',
  'settings.enableNotificationsDesc': 'Show system notifications when tasks are due',
  'settings.data': 'Data Management',
  'settings.export': 'Export Data',
  'settings.import': 'Import Data',
  'settings.exportSuccess': 'Data exported successfully',
  'settings.exportFail': 'Data export failed',
  'settings.importSuccess': 'Data imported. Please restart the app',
  'settings.importFail': 'Data import failed',
  'settings.reset': 'Reset to Defaults',

  // Calendar
  'sidebar.calendar': 'Calendar',
  'calendar.title': 'Calendar',
  'calendar.today': 'Today',
  'calendar.weekdays': 'Mon,Tue,Wed,Thu,Fri,Sat,Sun',
  'calendar.noTasks': 'No tasks',
  'calendar.moreTasks': '+{count} more',
  'calendar.tasksOnDay': 'Tasks on {date}',
  'calendar.allDayTasks': 'All tasks for this day',
  'calendar.displayMode': 'Display',
  'calendar.mode.dueDate': 'Due Date',
  'calendar.mode.createdAt': 'Created',
  'calendar.mode.updatedAt': 'Updated',
  'calendar.addTask': 'Add task',

  // Quick add
  'quickAdd.presetDate': 'Due date preset: {date}',

  // Common
  'common.loading': 'Loading...',
  'common.date.today': 'Today',
  'common.date.tomorrow': 'Tomorrow'
}

const dictionaries: Record<string, TranslationDict> = {
  'zh-CN': zhCN,
  en
}

let currentLang: Settings['language'] = 'zh-CN'

export function setLanguage(lang: Settings['language']): void {
  currentLang = lang
}

export function getLanguage(): Settings['language'] {
  return currentLang
}

/**
 * 翻译函数
 * @param key 翻译 key
 * @param params 插值参数 如 { count: 5 }
 */
export function t(key: string, params?: Record<string, string | number>): string {
  const dict = dictionaries[currentLang] || zhCN
  let text = dict[key] || zhCN[key] || key

  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(`{${k}}`, String(v))
    }
  }

  return text
}
