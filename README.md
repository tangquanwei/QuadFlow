# QuadFlow 象限心流

基于艾森豪威尔矩阵的四象限任务管理桌面应用
支持平台 Windows、Mac、Linux。
支持语言 简体中文/English。

![Electron](https://img.shields.io/badge/Electron-28-47848F?logo=electron)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)

## 功能

- 🟥 **Q1** 重要且紧急 · 🟩 **Q2** 重要不紧急 · 🟨 **Q3** 不重要但紧急 · ⬜ **Q4** 不重要不紧急
- 拖拽排序 · 快速添加（`#标签 @日期 !优先级 /Q1`）
- 日历视图 · 统计分析 · 回收站
- 中英文切换 · 深色模式 · 数据导入导出

## 愿景

### 我们要解决什么问题？

现代人面临的核心时间管理困境：

1. **任务混沌**：所有待办事项堆在一起，无法区分轻重缓急
2. **伪忙碌陷阱**：整天忙于 Q3（不重要但紧急）的事，忽略了 Q2（重要但不紧急）的事
3. **工具过载**：市面上的任务管理工具功能臃肿，学习成本高，反而成为负担
4. **缺乏反馈**：不知道自己的时间到底花在了哪里，无法持续改进

### QuadFlow 的核心主张

> **一个好的时间管理工具，不是让你做更多的事，而是让你做对的事。**

QuadFlow 通过「四象限」这一简洁而强大的认知框架，帮助用户：
- 🎯 **看清全局**：一眼看到所有任务的分布，知道什么最重要
- 🧠 **减少决策疲劳**：不用每次都纠结「接下来该做什么」
- 📈 **持续优化**：通过数据反馈，逐步将时间从 Q1/Q3 转移到 Q2
- 💫 **进入心流**：专注在当下最重要的事情上

---

## 目标用户

### 主要用户群

| 用户类型 | 特征 | 痛点 | 使用场景 |
|---------|------|------|---------|
| **知识工作者** | 程序员、设计师、产品经理 | 并行多个项目，被频繁打断 | 每天工作前规划，被打断时快速归类新任务 |
| **自由职业者** | 独立开发者、写作者、咨询师 | 没有外部约束，容易迷失优先级 | 每周规划，每日回顾 |
| **在校学生** | 大学生、考研/考证备考者 | 学业+社团+生活多线并行 | 学期规划、考试冲刺期密集管理 |
| **团队管理者** | 小组长、创业者 | 既要管自己的事，也要分配他人的事 | 每天晨会前理清当日重点 |

### 用户使用心智模型

```
用户打开 QuadFlow → 一眼看到四象限全景 → 快速判断当前该做什么
                                         ↓
                              Q1 有紧急的？→ 立即处理
                              Q1 为空？→ 太好了，去做 Q2
                              Q3 太多？→ 该学会拒绝/委托了
                              Q4 太多？→ 该反思时间去哪了
```
![alt text](img/board.png)
![alt text](img/board_ex.png)
![alt text](img/calender.png)
![alt text](img/stats.png)
![alt text](img/settings.png)

## 开发

```bash
npm install
npm run dev
```

## 打包

```bash
npm run dist:win    # Windows
npm run dist:mac    # macOS
npm run dist:linux  # Linux
```

## 技术栈

Electron · React 18 · TypeScript · Zustand · @dnd-kit · Tailwind CSS · Framer Motion · electron-store

## License

MIT
