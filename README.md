# Claude Code Web

> 从 Claude Code 源码迁移的命令系统与权限确认模块 — Web 版实现  
> 技术栈：React 18 + TypeScript + Vite + TailwindCSS


## 🎯 项目背景

[Claude Code](https://docs.anthropic.com/claude-code) 是一个终端内的 AI 代理工具，能自主执行代码修改、文件操作等复杂任务。本项目深入分析其源码（约 1900 个 TypeScript 文件，51 万行代码），提取并迁移了 **命令路由系统** 和 **权限确认机制** 到 Web 环境，用 React + TypeScript 复现其核心交互，并保留了良好的扩展性。

## ✨ 已实现功能

| 模块 | 功能 | 演示 |
| :--- | :--- | :--- |
| **命令系统** | 命令注册、解析、执行，支持异步 handler | 输入 `/help` 列出所有命令 |
| 内置命令 | `/help`, `/echo`, `/clear` | `/echo hello world` → 输出 "hello world" |
| **权限确认** | 危险操作前的模态确认框，支持键盘（ESC） | `/danger` 触发确认，点击 Confirm 才执行 |
| 错误处理 | 未知命令、handler 异常捕获并友好提示 | `/unknown` → 提示 "Unknown command" |

> 🎥 [在线演示](https://peach-bamboo.github.io/claude-code-web/)

## 🚀 快速开始

### 本地运行

```bash
git clone https://github.com/Peach-bamboo/claude-code-web.git
cd claude-code-web
npm install
npm run dev
```

访问 https://peach-bamboo.github.io/claude-code-web/ 即可体验。

### 构建生产版本

```bash
npm run build
npm run preview
```

## 🧠 核心设计亮点

### 1. 命令系统 – 高内聚低耦合

- **注册器**：基于 `Map` 实现，支持动态注册和覆盖警告。
- **解析器**：简单的按空格分割，支持带空格的参数（通过 `args.join(' ')` 保留）。
- **异步 handler**：通过 `Promise<void>` 支持异步命令，为后续集成文件操作等能力打好基础。
- **错误隔离**：单个命令的错误不会导致整个 REPL 崩溃，错误信息会返回给 UI 层展示。

### 2. 权限确认 – Promise 与 UI 状态协调

- **confirm helper**：返回 `Promise<boolean>`，通过 React 状态控制模态框显示/隐藏。
- **解耦注入**：通过 `CommandHelpers` 参数将 `confirm` 传递给命令，避免命令直接依赖全局变量。
- **键盘支持**：模态框支持 `ESC` 键取消，提升体验。

### 3. UI 与逻辑分离

- 命令只通过 `console.log` 输出结果，UI 层通过劫持 `console.log` 或事件监听来展示。
- `/clear` 命令通过自定义事件通知 UI 清空，而非直接操作 React 状态。

## 📂 项目结构

```text
claude-code-web/
├── src/
│   ├── commands/
│   │   ├── types.ts          # Command, CommandHandler, CommandHelpers
│   │   ├── registry.ts       # 命令注册与执行器
│   │   └── builtins.ts       # 内置命令（help, echo, clear, danger）
│   ├── components/
│   │   └── ConfirmModal.tsx  # 通用确认模态框
│   ├── App.tsx               # 主界面，集成命令系统与模态框状态
│   └── main.tsx
├── public/
├── index.html
├── package.json
└── README.md
```

## 🛠️ 技术栈

- **React 18** – UI 层，函数组件 + Hooks
- **TypeScript** – 严格类型，提升代码健壮性
- **Vite** – 极速开发构建
- **TailwindCSS** – 快速样式，终端风格界面

## 🔮 未来计划

- 命令历史记录（上下键浏览）
- 支持带引号的参数解析（如 `/echo "hello world"` 作为一个参数）
- 多确认框排队机制
- 工具调用可视化面板（展示 AI 调用工具的过程）
- 模型切换与对话历史管理

## 📝 学习笔记与源码分析

本项目是我学习 Claude Code 源码的实践产物。重点研究了以下模块：

- `src/commands/` – 命令定义、注册器、内置命令实现
- `src/permission/` 与 `src/ui/ConfirmDialog.tsx` – 权限确认的 Promise 包装模式

详细的分析笔记可以在 `docs/` 目录下查看，建议从以下内容开始：

- `docs/README.md`：笔记索引
- `docs/01-terms.md`：术语理解
- 后续还会持续补充命令系统、权限确认和 UI 相关分析

## 🤝 贡献

欢迎提交 Issue 或 PR，一起完善这个 Web 版 Claude Code 工具箱。


