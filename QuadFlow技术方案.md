# QuadFlow 技术方案

> Electron + React + TypeScript

---

## 一、技术选型

### 核心框架

| 技术 | 版本 | 选型理由 |
|------|------|---------|
| **Electron** | 28+ | 跨平台桌面应用，Web 技术栈开发，系统级 API 访问 |
| **React** | 18 | 组件化开发，虚拟 DOM，生态成熟 |
| **TypeScript** | 5+ | 类型安全，重构友好，IDE 智能提示 |

### 构建工具

| 技术 | 选型理由 |
|------|---------|
| **Vite** | 极速 HMR，开发体验远优于 Webpack，原生 ESM |
| **electron-builder** | 成熟的打包方案，支持 NSIS/DMG/AppImage |
| **electron-vite** | Vite 与 Electron 的官方集成方案，统一管理 main/preload/renderer |

### 状态管理

| 技术 | 选型理由 |
|------|---------|
| **Zustand** | 极简 API，无 boilerplate，体积小（~1KB），天然支持 TypeScript |

> **为什么不用 Redux Toolkit？**
> QuadFlow 是单用户本地应用，状态结构清晰（任务列表 + 设置），不需要 Redux 的中间件体系和 action/reducer 仪式感。Zustand 用 1 个文件就能搞定。

### UI 方案

| 技术 | 选型理由 |
|------|---------|
| **Tailwind CSS** 4 | 原子化 CSS，快速构建 UI，暗色模式内置支持 |
| **Framer Motion** | React 动画库，拖拽动效、列表过渡 |
| **@dnd-kit/core** | 现代拖拽库，替代已停维的 react-beautiful-dnd |
| **Lucide React** | 清爽图标库，Tree-shakable |

### 工具库

| 技术 | 用途 |
|------|------|
| **date-fns** | 日期处理（Tree-shakable，按需引入） |
| **nanoid** | 轻量 ID 生成（比 uuid 小 130 倍） |
| **clsx** | 条件 className 拼接 |
| **electron-store** | 主进程本地 JSON 持久化 |
| **sonner** | Toast 通知（比 react-hot-toast 更现代） |

### 开发工具

| 工具 | 用途 |
|------|------|
| **ESLint** + **Prettier** | 代码规范 + 格式化 |
| **electron-vite** | 开发服务器 + 构建 |
| **electron-builder** | 应用打包分发 |

---

## 二、架构设计

### 进程模型

```
┌─────────────────────────────────────────────────────┐
│                   Electron 应用                      │
│                                                     │
│  ┌───────────────────────────────────────────────┐  │
│  │  Main Process (主进程)          Node.js 环境   │  │
│  │                                               │  │
│  │  ┌─────────────┐  ┌──────────────────────┐   │  │
│  │  │ 窗口管理     │  │ IPC Handler          │   │  │
│  │  │ BrowserWindow│  │ 任务 CRUD            │   │  │
│  │  │ Tray        │  │ 数据导入/导出          │   │  │
│  │  │ Menu        │  │ 设置读写              │   │  │
│  │  └─────────────┘  └──────────────────────┘   │  │
│  │                                               │  │
│  │  ┌─────────────┐  ┌──────────────────────┐   │  │
│  │  │ 数据持久化   │  │ 系统集成             │   │  │
│  │  │ electron-   │  │ 桌面通知              │   │  │
│  │  │ store       │  │ 全局快捷键            │   │  │
│  │  │ 自动备份     │  │ 开机自启              │   │  │
│  │  └─────────────┘  └──────────────────────┘   │  │
│  └───────────────────────────────────────────────┘  │
│                         ↕ IPC (contextBridge)       │
│  ┌───────────────────────────────────────────────┐  │
│  │  Preload Script                               │  │
│  │  暴露安全的 API 给渲染进程                      │  │
│  └───────────────────────────────────────────────┘  │
│                         ↕ window.api                │
│  ┌───────────────────────────────────────────────┐  │
│  │  Renderer Process (渲染进程)    浏览器沙箱环境  │  │
│  │                                               │  │
│  │  ┌─────────────────────────────────────────┐  │  │
│  │  │  React 18 + TypeScript                  │  │  │
│  │  │                                         │  │  │
│  │  │  Pages:    Board | Stats | Settings     │  │  │
│  │  │  Store:    Zustand (tasks + settings)   │  │  │
│  │  │  Styles:   Tailwind CSS + Framer Motion │  │  │
│  │  └─────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

### IPC 通信设计

**原则**：渲染进程不直接访问 Node.js API，所有系统能力通过 preload 暴露的类型安全接口调用。

```typescript
// preload 暴露的 API 类型定义
interface ElectronAPI {
  // 任务
  tasks: {
    getAll(): Promise<Task[]>
    save(tasks: Task[]): Promise<void>
  }
  // 设置
  settings: {
    get(): Promise<Settings>
    save(settings: Settings): Promise<void>
  }
  // 数据
  data: {
    exportJSON(): Promise<boolean>
    importJSON(): Promise<Task[] | null>
  }
  // 窗口
  window: {
    minimize(): void
    maximize(): void
    close(): void
    setAlwaysOnTop(flag: boolean): void
  }
  // 系统
  system: {
    showNotification(title: string, body: string): void
    getAppVersion(): Promise<string>
  }
}
```

**通信流程**：

```
渲染进程                    Preload                     主进程
   │                          │                           │
   │  window.api.tasks.getAll()                           │
   │─────────────────────────>│                           │
   │                          │  ipcRenderer.invoke       │
   │                          │  ('tasks:getAll')         │
   │                          │──────────────────────────>│
   │                          │                           │ store.get('tasks')
   │                          │        Task[]             │
   │                          │<──────────────────────────│
   │        Task[]            │                           │
   │<─────────────────────────│                           │
```

---

## 三、项目结构

```
quadflow/
├── electron.vite.config.ts          # electron-vite 统一配置
├── package.json
├── tsconfig.json                    # 根 TS 配置
├── tsconfig.node.json               # 主进程 TS 配置
├── tsconfig.web.json                # 渲染进程 TS 配置
│
├── resources/                       # 应用资源
│   ├── icon.ico                     # Windows 图标
│   ├── icon.icns                    # macOS 图标
│   └── icon.png                     # Linux 图标
│
├── src/
│   ├── main/                        # ── 主进程 ──
│   │   ├── index.ts                 # 入口：窗口创建、生命周期
│   │   ├── ipc.ts                   # IPC handler 注册
│   │   ├── store.ts                 # electron-store 封装
│   │   ├── tray.ts                  # 系统托盘
│   │   └── updater.ts              # 自动更新（预留）
│   │
│   ├── preload/                     # ── 预加载脚本 ──
│   │   ├── index.ts                 # contextBridge 暴露 API
│   │   └── index.d.ts              # 渲染进程的类型声明
│   │
│   ├── renderer/                    # ── 渲染进程 (React) ──
│   │   ├── index.html               # HTML 入口
│   │   ├── main.tsx                 # React 入口
│   │   ├── App.tsx                  # 根组件 + 路由
│   │   │
│   │   ├── assets/                  # 静态资源
│   │   │   └── styles/
│   │   │       └── index.css        # Tailwind 入口 + 全局样式
│   │   │
│   │   ├── components/              # 组件
│   │   │   ├── ui/                  # 基础 UI 原子组件
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Select.tsx
│   │   │   │   └── Tooltip.tsx
│   │   │   │
│   │   │   ├── layout/             # 布局
│   │   │   │   ├── TitleBar.tsx     # 自定义标题栏（无边框窗口）
│   │   │   │   ├── Sidebar.tsx      # 侧边导航
│   │   │   │   └── Layout.tsx       # 整体布局壳
│   │   │   │
│   │   │   ├── board/              # 四象限面板
│   │   │   │   ├── QuadrantBoard.tsx    # 四象限容器 + DnD Context
│   │   │   │   ├── QuadrantZone.tsx     # 单个象限区域 (Droppable)
│   │   │   │   └── QuadrantHeader.tsx   # 象限标题栏
│   │   │   │
│   │   │   ├── task/               # 任务
│   │   │   │   ├── TaskCard.tsx     # 任务卡片 (Draggable)
│   │   │   │   ├── TaskDetail.tsx   # 任务详情侧滑面板
│   │   │   │   ├── TaskForm.tsx     # 创建/编辑表单
│   │   │   │   ├── TaskQuickAdd.tsx # 快速输入框
│   │   │   │   └── SubTaskList.tsx  # 子任务列表
│   │   │   │
│   │   │   ├── stats/              # 统计
│   │   │   │   ├── StatsPage.tsx
│   │   │   │   ├── QuadrantChart.tsx    # 象限分布图
│   │   │   │   └── WeeklyTrend.tsx      # 周完成趋势
│   │   │   │
│   │   │   └── settings/           # 设置
│   │   │       └── SettingsPage.tsx
│   │   │
│   │   ├── stores/                  # Zustand 状态
│   │   │   ├── useTaskStore.ts      # 任务状态
│   │   │   └── useSettingsStore.ts  # 设置状态
│   │   │
│   │   ├── hooks/                   # 自定义 Hooks
│   │   │   ├── useElectronAPI.ts    # 封装 window.api 调用
│   │   │   ├── useAutoSave.ts       # 状态变更自动持久化
│   │   │   └── useKeyboard.ts       # 快捷键绑定
│   │   │
│   │   ├── types/                   # 类型定义
│   │   │   ├── task.ts
│   │   │   ├── quadrant.ts
│   │   │   └── settings.ts
│   │   │
│   │   └── lib/                     # 工具函数
│   │       ├── constants.ts         # 象限配置、颜色等常量
│   │       ├── date.ts              # 日期工具
│   │       └── task-parser.ts       # 快速输入语法解析
│   │
│   └── shared/                      # 主进程/渲染进程共享
│       └── types.ts                 # IPC 通道名、共享类型
│
├── electron-builder.yml             # 打包配置
└── .vscode/
    ├── extensions.json              # 推荐插件
    └── settings.json                # 编辑器设置
```

---

## 四、数据模型

### Task

```typescript
interface Task {
  id: string                    // nanoid 生成
  title: string                 // 任务标题
  description: string           // 描述（Markdown）
  quadrant: 'Q1' | 'Q2' | 'Q3' | 'Q4'  // 所属象限
  status: 'todo' | 'in_progress' | 'done' | 'archived'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  tags: string[]                // 标签
  dueDate: string | null        // ISO 日期字符串
  estimatedMinutes: number | null
  actualMinutes: number | null
  subtasks: SubTask[]
  order: number                 // 象限内排序权重
  createdAt: string             // ISO 时间戳
  updatedAt: string
  completedAt: string | null
  deletedAt: string | null      // 软删除（回收站）
}

interface SubTask {
  id: string
  title: string
  done: boolean
}
```

### Settings

```typescript
interface Settings {
  theme: 'light' | 'dark' | 'system'
  language: 'zh-CN' | 'en'
  window: {
    alwaysOnTop: boolean
    minimizeToTray: boolean
    startMinimized: boolean
  }
  notifications: {
    enabled: boolean
    sound: boolean
    beforeDueMinutes: number    // 截止前 N 分钟提醒
    dailyPlanTime: string       // 每日规划提醒时间 "08:00"
    dailyReviewTime: string     // 每日回顾提醒时间 "21:00"
  }
  display: {
    showCompleted: boolean
    sortBy: 'dueDate' | 'priority' | 'createdAt'
    sortOrder: 'asc' | 'desc'
    quadrantColors: Record<string, string>  // 自定义象限颜色
  }
  backup: {
    autoBackup: boolean
    maxBackups: number          // 最多保留备份数
  }
}
```

### 存储结构

```json
// electron-store 的 JSON 结构
{
  "tasks": [/* Task[] */],
  "trashedTasks": [/* Task[] — 软删除的任务 */],
  "settings": {/* Settings */},
  "meta": {
    "version": "1.0.0",
    "lastBackup": "2026-02-11T10:00:00Z"
  }
}
```

---

## 五、状态管理

### useTaskStore

```typescript
// Zustand store — 简洁、无 boilerplate
interface TaskStore {
  // 状态
  tasks: Task[]
  selectedTaskId: string | null
  filter: TaskFilter

  // 操作
  loadTasks(): Promise<void>           // 从主进程加载
  addTask(input: TaskInput): void
  updateTask(id: string, patch: Partial<Task>): void
  deleteTask(id: string): void         // 软删除 → 回收站
  restoreTask(id: string): void        // 从回收站恢复
  permanentDelete(id: string): void    // 永久删除
  moveToQuadrant(id: string, quadrant: QuadrantType): void
  reorder(id: string, quadrant: QuadrantType, newOrder: number): void
  toggleComplete(id: string): void
  selectTask(id: string | null): void
  setFilter(filter: Partial<TaskFilter>): void

  // 派生（通过 getter 或组件内 useMemo）
  getTasksByQuadrant(quadrant: QuadrantType): Task[]
  getTrashedTasks(): Task[]
}
```

### useSettingsStore

```typescript
interface SettingsStore {
  settings: Settings
  loadSettings(): Promise<void>
  updateSettings(patch: Partial<Settings>): void
  resetSettings(): void
}
```

### 自动持久化

```typescript
// useAutoSave hook — 监听 store 变化，自动写入主进程
function useAutoSave() {
  const tasks = useTaskStore((s) => s.tasks)
  const settings = useSettingsStore((s) => s.settings)

  // 防抖 500ms 后写入
  useEffect(() => {
    const timer = setTimeout(() => {
      window.api.tasks.save(tasks)
    }, 500)
    return () => clearTimeout(timer)
  }, [tasks])

  useEffect(() => {
    const timer = setTimeout(() => {
      window.api.settings.save(settings)
    }, 500)
    return () => clearTimeout(timer)
  }, [settings])
}
```

---

## 六、核心交互实现方案

### 6.1 拖拽（@dnd-kit）

```
QuadrantBoard
  └─ DndContext (onDragEnd → moveToQuadrant / reorder)
       ├─ QuadrantZone [Q1] ← SortableContext + useDroppable
       │    ├─ TaskCard ← useSortable
       │    └─ TaskCard
       ├─ QuadrantZone [Q2]
       ├─ QuadrantZone [Q3]
       └─ QuadrantZone [Q4]
```

**拖拽行为**：
- **象限内拖拽**：重新排序（更新 order 字段）
- **跨象限拖拽**：改变 quadrant + 插入到目标位置
- **拖拽中**：DragOverlay 显示卡片半透明预览

### 6.2 快速输入语法解析

```
输入: "修复登录BUG #工作 @今天 !高 /Q1"
       ↓ task-parser.ts
解析结果: {
  title: "修复登录BUG",
  tags: ["工作"],
  dueDate: "2026-02-11",
  priority: "high",
  quadrant: "Q1"
}
```

**解析规则**（正则匹配 + 剩余部分为标题）：

| 语法 | 正则 | 解析结果 |
|------|------|---------|
| `#标签` | `/#(\S+)/g` | tags[] |
| `@日期` | `/@(\S+)/` | dueDate（支持：今天/明天/周X/M月D日） |
| `!优先级` | `/!(高\|中\|低\|紧急)/` | priority |
| `/象限` | `/\/(Q[1-4])/i` | quadrant |

### 6.3 自定义标题栏

使用 Electron 的 `frame: false` + HTML 自定义标题栏：

```
┌─────────────────────────────────────────────────────────┐
│ [🔷 QuadFlow]           (可拖拽区域)        [─][□][×]  │
└─────────────────────────────────────────────────────────┘
```

- CSS: `-webkit-app-region: drag` 使标题栏可拖拽
- 最小化/最大化/关闭按钮通过 IPC 调用 `window.api.window.*`
- macOS 自动适配红绿灯按钮位置

### 6.4 任务详情侧滑面板

点击 TaskCard → 右侧滑出详情面板（不是弹窗，不遮挡象限视图）：

```
┌──────────────────────────────────┬──────────────────┐
│                                  │   任务详情        │
│         四象限面板                │   ────────       │
│       （宽度自适应缩小）          │   标题/描述       │
│                                  │   子任务列表      │
│                                  │   活动记录        │
│                                  │                  │
└──────────────────────────────────┴──────────────────┘
```

- Framer Motion `AnimatePresence` + `layoutId` 实现平滑滑入
- ESC 键关闭面板

---

## 七、数据持久化策略

### 存储层级

```
主存储 (electron-store)
  │  quadflow.json — 所有数据
  │
  ├─ 自动备份 (每日)
  │    backups/
  │      ├─ 2026-02-11.json
  │      ├─ 2026-02-10.json
  │      └─ ... (最多保留 30 份)
  │
  └─ 手动导出
       用户选择路径 → QuadFlow_Export_2026-02-11.json
```

### 数据完整性

| 机制 | 说明 |
|------|------|
| **写入防抖** | 状态变更后延迟 500ms 批量写入，避免频繁 IO |
| **写入前备份** | 每次写入前将旧数据存为 `.bak`，写入失败可回滚 |
| **启动校验** | 应用启动时校验数据格式，异常时尝试加载 `.bak` |
| **Schema 迁移** | `meta.version` 字段标记数据版本，升级时自动迁移 |

### 导入/导出格式

```json
{
  "app": "QuadFlow",
  "version": "1.0.0",
  "exportedAt": "2026-02-11T10:00:00Z",
  "data": {
    "tasks": [],
    "settings": {}
  }
}
```

---

## 八、窗口与系统集成

### 窗口配置

```typescript
const mainWindow = new BrowserWindow({
  width: 1200,
  height: 800,
  minWidth: 900,
  minHeight: 600,
  frame: false,                    // 无原生边框
  titleBarStyle: 'hiddenInset',    // macOS 红绿灯
  transparent: false,
  webPreferences: {
    preload: join(__dirname, '../preload/index.js'),
    sandbox: true,                 // 安全沙箱
    contextIsolation: true,        // 上下文隔离
    nodeIntegration: false,        // 禁止 Node 集成
  },
})
```

### 系统托盘

```
右键菜单：
  📋 打开 QuadFlow
  ──────────────
  📝 快速添加任务
  ──────────────
  🔴 Q1: 2 个  🟢 Q2: 3 个
  🟡 Q3: 1 个  ⚪ Q4: 0 个
  ──────────────
  ⚙️ 设置
  ❌ 退出
```

### 全局快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+Shift+Q` | 显示/隐藏窗口 |
| `Ctrl+Shift+N` | 快速添加任务（悬浮输入框） |

---

## 九、构建与分发

### electron-builder.yml

```yaml
appId: com.quanwei.quadflow
productName: QuadFlow
copyright: Copyright © 2026 Quanwei

directories:
  output: dist
  buildResources: resources

win:
  target:
    - target: nsis
      arch: [x64]
  icon: resources/icon.ico

nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
  shortcutName: QuadFlow

mac:
  target: [dmg]
  icon: resources/icon.icns
  category: public.app-category.productivity

linux:
  target: [AppImage]
  icon: resources/icon.png
  category: Utility
```

### package.json scripts

```json
{
  "scripts": {
    "dev": "electron-vite dev",
    "build": "electron-vite build",
    "preview": "electron-vite preview",
    "dist": "electron-vite build && electron-builder",
    "dist:win": "electron-vite build && electron-builder --win",
    "dist:mac": "electron-vite build && electron-builder --mac",
    "dist:linux": "electron-vite build && electron-builder --linux",
    "lint": "eslint . --ext .ts,.tsx --fix",
    "typecheck": "tsc --noEmit"
  }
}
```

---

## 十、依赖清单

### 生产依赖

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "zustand": "^5.0.0",
    "@dnd-kit/core": "^6.1.0",
    "@dnd-kit/sortable": "^8.0.0",
    "@dnd-kit/utilities": "^3.2.0",
    "framer-motion": "^11.0.0",
    "lucide-react": "^0.400.0",
    "sonner": "^1.5.0",
    "date-fns": "^3.6.0",
    "nanoid": "^5.0.0",
    "clsx": "^2.1.0",
    "electron-store": "^8.2.0"
  }
}
```

### 开发依赖

```json
{
  "devDependencies": {
    "electron": "^28.0.0",
    "electron-vite": "^2.3.0",
    "electron-builder": "^24.13.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "typescript": "^5.5.0",
    "tailwindcss": "^4.0.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "eslint": "^8.57.0",
    "prettier": "^3.3.0",
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "@typescript-eslint/parser": "^7.0.0"
  }
}
```

**总计 13 个生产依赖，14 个开发依赖。** 没有冗余。

---

## 十一、性能设计

| 场景 | 策略 |
|------|------|
| **应用启动** | 主进程最小化初始化，渲染进程懒加载非首屏内容，目标 < 2s |
| **任务列表渲染** | 每个象限独立 React key，避免跨象限重渲染 |
| **拖拽** | @dnd-kit 使用 CSS transform 而非重排，60fps 流畅拖拽 |
| **数据写入** | 防抖 500ms，批量写入，避免频繁磁盘 IO |
| **大量任务** | 象限内 > 50 条时启用虚拟滚动（react-virtual） |
| **动画** | Framer Motion 的 `layout` 动画使用 GPU 加速的 transform |
| **包体积** | Vite tree-shaking + 按需引入 date-fns，目标安装包 < 80MB |

---

## 十二、安全设计

| 措施 | 说明 |
|------|------|
| `contextIsolation: true` | 渲染进程与 Node.js 完全隔离 |
| `sandbox: true` | 渲染进程在沙箱中运行 |
| `nodeIntegration: false` | 渲染进程无法直接调用 Node API |
| Preload 白名单 | 只暴露必要的 IPC 通道，不暴露任意执行能力 |
| CSP 头 | Content-Security-Policy 限制资源加载来源 |
| electron-store 加密 | 可选 AES-256 加密存储 |

---

## 十三、技术选型变更说明

相比初版方案，本方案做了以下优化：

| 变更项 | 初版 | 本版 | 理由 |
|-------|------|------|------|
| 构建工具 | Webpack 5 | **Vite (electron-vite)** | 开发体验提升 10 倍，HMR 毫秒级 |
| 状态管理 | Redux Toolkit + React Redux | **Zustand** | 单用户本地应用不需要 Redux 的复杂度 |
| 拖拽库 | react-beautiful-dnd | **@dnd-kit** | rbd 已停维 2 年，dnd-kit 更现代、可扩展 |
| ID 生成 | uuid | **nanoid** | 体积更小，速度更快，URL 安全 |
| Toast | react-hot-toast | **sonner** | API 更简洁，动画更丝滑 |
| 日期库 | date-fns 2.x | **date-fns 3.x** | 原生 ESM，tree-shaking 更好 |
| 打包配置格式 | JSON | **YAML** | 可读性更好，支持注释 |
