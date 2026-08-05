# 周计划 - 要事第一

一个基于《高效能人士的七个习惯》中“要事第一”原则的桌面周计划工具。

它的工作流很简单：先确定本周角色，再为角色设定目标，最后把目标拆成任务放进一周视图里。适合用来做一周内的学习、工作、项目和生活安排。

## 产品思考

这个 App 的设计初衷是做一个足够轻量、对小白友好的周计划工具，打开即用。

很多时间管理工具的问题是：功能很多，但用户还没开始计划，就已经被项目、看板、标签、筛选器和复杂设置劝退了。这个工具希望把使用门槛压低，让用户只需要理解三个动作：

1. 我这周有哪些角色？
2. 每个角色最重要的目标是什么？
3. 我准备在哪一天、哪个时间段推进它？

因此，当前版本更重视“快速进入状态”和“低理解成本”：左侧负责角色与目标，右侧负责周视图和任务安排，数据默认保存在本地，不要求登录，也不引入复杂协作流程。

后续规划上，这个项目希望从桌面小工具继续演进为更可组合的时间规划能力：一方面保留适合普通用户直接使用的图形界面，另一方面逐步抽象出 CLI 能力，让 Codex 等自动化/智能体框架可以读取、创建、调整计划任务。这样它不只是一个手动操作的日程工具，也可以成为 AI 工作流中的个人计划上下文入口。

## 使用效果

![周计划使用效果](docs/assets/weekly-planner-screenshot.png)

## 如何使用

### 方式一：直接使用打包好的程序

如果你只是想使用这个工具，不需要关心代码。

1. 打开仓库右侧的 **Releases**。
2. 下载最新版本里的 Windows 安装包或可执行文件。
3. 双击运行 `周计划.exe` 或安装包即可。

如果 Releases 里暂时还没有发布文件，可以联系仓库作者获取打包好的 `.exe`。

### 方式二：从源码运行

如果你想自己运行或修改这个项目，需要先安装 Node.js，然后在项目目录中执行：

```bash
npm install
npm run dev
```

这会启动开发环境，并打开 Electron 桌面应用。

### 方式三：自己打包

```bash
npm install
npm run build
```

打包完成后，Windows 程序会输出到：

```text
weekly-app/
```

## 当前版本

- 应用版本：`1.2.0`
- 技术栈：Electron 28 + React 18 + Vite 5 + TypeScript
- 数据存储：Electron 环境下保存到本地 `userData/planner-data.json`；浏览器开发环境下使用 `localStorage`

桌面版会在保存前自动解除数据文件的只读属性，并将上一版本保留为
`planner-data.json.backup`。安装包只包含程序文件，不包含任何用户的计划数据。

## 核心功能

- 按周管理角色和目标。
- 支持新增、编辑、删除角色和目标。
- 支持目标完成状态：进行中 / 已完成。
- 支持使命宣言编辑。
- 按周展示任务卡片，周日作为一周起点。
- 支持上一周、下一周、回到本周。
- 支持任务新增、编辑、删除。
- 支持任务关联角色和目标。
- 支持任务完成勾选。
- 支持任务在同一天内排序，也支持拖到其他日期。
- Electron 桌面端支持托盘和屏幕右侧触发条。

## 后续规划

- 抽象核心数据读写能力，为 CLI 调用做准备。
- 支持通过命令行创建、查询、更新任务。
- 为 Codex 等自动化/智能体框架提供稳定的数据入口。
- 增加数据导出与备份能力，降低长期使用风险。
- 在保持轻量的前提下，继续优化新手引导和周计划复盘体验。

## 目录说明

这是提交到 GitHub 的主要目录结构：

```text
czh_priority/
├── docs/
│   └── assets/
│       └── weekly-planner-screenshot.png # README 使用效果图
├── electron/                             # Electron 主进程、预加载脚本、托盘/窗口逻辑
│   ├── main.js                           # 创建主窗口、侧边触发条、托盘、IPC、本地 JSON 读写
│   ├── preload.js                        # 暴露安全 API 给 React 前端
│   ├── trigger-preload.js                # 侧边触发条窗口使用的 API
│   ├── icon.png                          # Electron 窗口/托盘图标
│   └── icon.svg                          # 图标源文件
├── src/                                  # React 前端源码
│   ├── main.tsx                          # React 入口
│   ├── App.tsx                           # 应用壳层，连接左右面板和任务弹窗
│   ├── types.ts                          # Role / Goal / Task / AppData 类型定义
│   ├── store/
│   │   └── useStore.ts                   # 状态管理、数据迁移、本地持久化
│   ├── components/
│   │   ├── LeftPanel.tsx                 # 左侧角色、目标、使命宣言
│   │   ├── RightPanel.tsx                # 右侧周视图、任务卡片、拖拽排序
│   │   └── TaskModal.tsx                 # 添加/编辑/删除任务弹窗
│   ├── styles/                           # 全局样式和组件样式
│   └── utils/colors.ts                   # 根据目标 id 生成稳定柔和配色
├── index.html                            # Vite HTML 入口
├── vite.config.ts                        # Vite 配置
├── tsconfig.json                         # TypeScript 配置
├── package.json                          # npm 脚本、依赖、electron-builder 配置
├── package-lock.json                     # 锁定依赖版本
├── app.ico                               # Windows 打包图标
├── .gitignore                            # Git 忽略规则
└── README.md                             # 项目说明
```

## 数据结构

应用主数据结构在 `src/types.ts`：

```ts
interface AppData {
  weekRoles: { [weekStart: string]: Role[] }
  tasks: Task[]
  currentWeekStart: string
  mission: string[]
}
```

`useStore.ts` 会兼容旧数据：如果旧数据里还有 `roles` 字段，会自动迁移到当前周的 `weekRoles`。
