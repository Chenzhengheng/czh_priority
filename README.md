# 周计划 - 要事第一

一个基于《高效能人士的七个习惯》中“要事第一”原则的桌面周计划工具。

它的工作流很简单：先确定本周角色，再为角色设定目标，最后把目标拆成任务放进一周视图里。当前最好用的打包版本是 `weekly-app/win-unpacked/周计划.exe`。

## 当前版本

- 应用版本：`1.2.0`
- 技术栈：Electron 28 + React 18 + Vite 5 + TypeScript
- 数据存储：Electron 环境下保存到本地 `userData/planner-data.json`；浏览器开发环境下使用 `localStorage`
- 最新成品目录：`weekly-app/win-unpacked/`

## 常用命令

```bash
npm install
npm run dev
npm run build
npm run pack
```

- `npm run dev`：启动 Vite 和 Electron 开发环境。
- `npm run build`：构建前端并打包 Windows 安装目标。
- `npm run pack`：构建前端并输出未安装版目录，当前输出到 `weekly-app/`。

## 目录说明

```text
时间规划小工具/
├── electron/              # Electron 主进程、预加载脚本、托盘/窗口逻辑
│   ├── main.js            # 创建主窗口、侧边触发条、托盘、IPC、本地 JSON 读写
│   ├── preload.js         # 暴露安全 API 给 React 前端
│   ├── trigger-preload.js # 侧边触发条窗口使用的 API
│   ├── icon.png           # Electron 窗口/托盘图标
│   └── icon.svg           # 图标源文件
├── src/                   # React 前端源码
│   ├── main.tsx           # React 入口
│   ├── App.tsx            # 应用壳层，连接左右面板和任务弹窗
│   ├── types.ts           # Role / Goal / Task / AppData 类型定义
│   ├── store/
│   │   └── useStore.ts    # 状态管理、数据迁移、本地持久化
│   ├── components/
│   │   ├── LeftPanel.tsx  # 左侧角色、目标、使命宣言
│   │   ├── RightPanel.tsx # 右侧周视图、任务卡片、拖拽排序
│   │   └── TaskModal.tsx  # 添加/编辑/删除任务弹窗
│   ├── styles/            # 全局样式和组件样式
│   └── utils/colors.ts    # 根据目标 id 生成稳定柔和配色
├── index.html             # Vite HTML 入口
├── vite.config.ts         # Vite 配置
├── tsconfig.json          # TypeScript 配置
├── package.json           # npm 脚本、依赖、electron-builder 配置
├── package-lock.json      # 锁定依赖版本，建议提交
├── app.ico                # Windows 打包图标
├── dist/                  # 前端构建产物，可重新生成，不建议提交
├── weekly-app/            # 最新 Electron 打包输出，可重新生成，不建议提交
├── release/               # 旧打包输出，可归档或删除
├── build-output/          # 旧打包输出，可归档或删除
├── app/                   # 旧打包输出，可归档或删除
└── node_modules/          # 本地依赖，不提交
```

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

## GitHub 提交建议

建议提交：

```text
electron/
src/
index.html
vite.config.ts
tsconfig.json
package.json
package-lock.json
app.ico
README.md
.gitignore
```

不建议提交：

```text
node_modules/
dist/
weekly-app/
release/
build-output/
app/
*.asar
_del_temp.js
.electron-data/
```

如果要在 GitHub Releases 里发布可执行文件，可以只上传 `weekly-app/win-unpacked/周计划.exe` 或重新打包生成安装包，不需要把整个打包目录放进 Git 仓库。

## 已知小事项

- `release/`、`build-output/`、`app/` 是旧打包输出，不影响当前源码。
- `weekly-app/` 是当前最新打包输出，但仍然属于构建产物。
- 根目录的临时 `.asar` 文件不属于源码，建议不要提交。
