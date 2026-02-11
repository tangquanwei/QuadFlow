# QuadFlow — Copilot Instructions

## Project Overview

**QuadFlow (象限心流)** is a desktop task management app based on the Eisenhower Matrix (four-quadrant time management). Built with **Electron + React 18 + TypeScript**, using **electron-vite** for builds.

- Product spec: `QuadFlow产品规划.md`
- Technical spec: `QuadFlow技术方案.md`

## Architecture (Three-Process Model)

```
src/main/        → Electron main process (Node.js): window, tray, IPC handlers, electron-store
src/preload/     → contextBridge: exposes typed `window.api` to renderer (whitelist only)
src/renderer/    → React SPA: UI, Zustand stores, components
src/shared/      → Types and constants shared across processes
```

**Critical rule**: Renderer NEVER accesses Node.js directly. All system calls go through `window.api.*` → IPC → main process. Always maintain `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`.

## Tech Stack (Do NOT Substitute)

| Layer | Technology | Notes |
|-------|-----------|-------|
| Build | **electron-vite** | NOT webpack. Scripts: `electron-vite dev/build` |
| State | **Zustand** | NOT Redux. One file per store in `stores/` |
| Drag & Drop | **@dnd-kit** | NOT react-beautiful-dnd (deprecated) |
| Styling | **Tailwind CSS 4** + **Framer Motion** | Atomic CSS + layout animations |
| IDs | **nanoid** | NOT uuid |
| Dates | **date-fns v3** | Tree-shakable, import individual functions |
| Icons | **lucide-react** | |
| Toast | **sonner** | NOT react-hot-toast |
| Persistence | **electron-store** | JSON in main process, accessed via IPC |

## Domain Model — Four Quadrants

Tasks belong to one of four quadrants. This is the core concept:

- **Q1** (red `#EF4444`): Important & Urgent — handle immediately, aim to reduce
- **Q2** (green `#10B981`): Important & Not Urgent — plan & invest here, aim to increase
- **Q3** (yellow `#F59E0B`): Not Important & Urgent — delegate or minimize
- **Q4** (gray `#6B7280`): Not Important & Not Urgent — avoid

Quadrant config lives in `renderer/lib/constants.ts`. Tasks have `quadrant: 'Q1' | 'Q2' | 'Q3' | 'Q4'`.

## Key Data Types (see `renderer/types/`)

```typescript
interface Task {
  id: string; title: string; description: string;
  quadrant: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  status: 'todo' | 'in_progress' | 'done' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  tags: string[]; dueDate: string | null;
  subtasks: SubTask[]; order: number;
  deletedAt: string | null;  // soft delete → trash
  createdAt: string; updatedAt: string; completedAt: string | null;
}
```

## Coding Patterns

- **Zustand stores**: Define in `renderer/stores/useTaskStore.ts` and `useSettingsStore.ts`. Use selector pattern: `useTaskStore((s) => s.tasks)`.
- **Auto-save**: `useAutoSave` hook debounces 500ms then calls `window.api.tasks.save()`. Don't manually persist.
- **Soft delete**: `deleteTask` sets `deletedAt`, doesn't remove. `permanentDelete` for actual removal.
- **DnD structure**: `QuadrantBoard` → `DndContext` → `QuadrantZone` (droppable) → `TaskCard` (sortable).
- **Quick-add syntax**: `task-parser.ts` parses `#tag @date !priority /Q1` from raw input string.
- **Custom titlebar**: `frame: false` window, `TitleBar.tsx` component with `-webkit-app-region: drag`.
- **Task detail**: Right-side slide panel (not modal), using Framer Motion `AnimatePresence`.

## Component Organization

```
components/
  ui/        → Reusable atoms: Button, Input, Modal, Select, Tooltip
  layout/    → TitleBar, Sidebar, Layout (app shell)
  board/     → QuadrantBoard, QuadrantZone, QuadrantHeader
  task/      → TaskCard, TaskDetail, TaskForm, TaskQuickAdd, SubTaskList
  stats/     → StatsPage, QuadrantChart, WeeklyTrend
  settings/  → SettingsPage
```

## Commands

```bash
npm run dev          # electron-vite dev (HMR)
npm run build        # electron-vite build
npm run dist:win     # Build + package for Windows (NSIS)
npm run lint         # ESLint fix
npm run typecheck    # tsc --noEmit
```

## Language

- Always address the user as **Quanwei**
- **UI text**: Support both Chinese (zh-CN) and English (en). zh-CN is the default.
- **Code identifiers**: Always English (variable names, function names, file names)
- **Code comments**: Follow the language of the current file context; prefer Chinese for inline explanations
- **i18n**: All user-facing strings should be externalizable for future i18n support. Avoid hardcoding UI text directly in JSX — extract to constants or a translation layer.
