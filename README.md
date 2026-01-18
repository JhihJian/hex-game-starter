# 六边形游戏开发模板

<div align="center">

![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?logo=typescript)
![React](https://img.shields.io/badge/React-18-61dafb?logo=react)
![Pixi.js](https://img.shields.io/badge/Pixi.js-7.4-e91e63?logo=pixiv)
![License](https://img.shields.io/badge/License-MIT-green)
![Node](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js)

</div>

基于 CivIdle 项目架构设计的现代化六边形地图游戏开发模板。

> **📸 项目截图**: 请在此处添加游戏截图或 GIF 演示，展示游戏的主要功能和界面。

## 特性

### 核心系统
- **六边形网格系统** - 完整的立方坐标系实现，支持距离计算、邻居查询、范围遍历
- **Pixi.js 渲染** - 高性能 WebGL 2D 渲染
- **相机控制** - 平移、缩放、触摸支持，支持视野裁剪优化
- **动画系统** - 灵活的 Action 动画框架
- **WebSocket 通信** - 客户端/服务端实时通信支持（可选）
- **现代 UI** - Tailwind CSS + React 组件
- **TypeScript** - 完整的类型支持

### 游戏功能
- **地形生成** - 程序化地形生成，支持缓存
- **建筑系统** - 建造、升级（最高5级）、拆除建筑
- **资源系统** - 多种资源类型，建筑自动生产
- **持久化存储** - 使用 localStorage 自动保存游戏状态（每30秒）
- **建筑升级** - 建筑等级影响产量（每级+50%）

### 性能优化
- **视野裁剪** - 只渲染可见区域内的瓦片，提升大地图性能
- **地形缓存** - 避免重复生成地形
- **自动保存** - 定期保存游戏状态，防止数据丢失

## 项目结构

```
六边形地图项目/
├── client/          # 客户端 (Vite + React + Pixi.js)
│   ├── src/
│   │   ├── core/           # 🔧 游戏无关核心模块（可复用）
│   │   │   ├── animation/  # 动画系统
│   │   │   └── render/     # 渲染系统（相机、六边形渲染器）
│   │   ├── game/           # 🎮 游戏特定逻辑（需替换）
│   │   ├── ui/             # 🎮 游戏UI组件（需替换）
│   │   ├── network/        # 🔧 网络管理器（可复用）
│   │   └── storage/        # 🔧 存储管理器（可复用）
├── server/          # 服务端 (Node.js + WebSocket)
│   └── src/
│       ├── Server.ts       # 🔧 WebSocket服务器（可复用）
│       └── index.ts        # 服务器入口
├── shared/          # 共享代码（完全可复用）
│   └── src/
│       ├── hex/            # 🔧 六边形网格系统
│       ├── utils/          # 🔧 工具类（向量、事件、辅助函数）
│       └── types/          # 🎮 类型定义（需修改）
├── package.json     # 根配置
└── pnpm-workspace.yaml
```

**图例**: 🔧 = 游戏无关模块（可直接复用） | 🎮 = 游戏特定模块（需修改/替换）

## 架构说明

### 设计理念

本项目采用**模块化分层架构**，将游戏无关的核心功能与游戏特定逻辑严格分离，使其可作为通用模板快速开发新游戏。

### 核心可复用模块（Game-Agnostic）

这些模块与具体游戏逻辑无关，可直接用于任何六边形地图游戏：

#### 1. **六边形网格系统** (`shared/src/hex/`)
- **Hex.ts**: 立方坐标系统，支持方向、距离、旋转、插值等操作
- **Grid.ts**: 网格管理，坐标转换、邻居查询、范围遍历、边界检测
- **适用场景**: 任何基于六边形地图的游戏（策略、塔防、RPG等）

#### 2. **动画系统** (`client/src/core/animation/`)
- **ActionManager.ts**: 动作生命周期管理
- **Action.ts**: 动作基类
- **Actions.ts**: 动作工厂（插值、延迟、序列、并行、重复）
- **Easing.ts**: 20+ 缓动函数
- **适用场景**: 任何需要补间动画的2D游戏

#### 3. **相机系统** (`client/src/core/render/Camera.ts`)
- 平移、缩放、触摸支持
- 视野裁剪优化
- 屏幕/世界坐标转换
- **适用场景**: 任何需要可移动视角的2D游戏

#### 4. **工具类** (`shared/src/utils/`)
- **Vector2.ts**: 完整的2D向量数学库
- **TypedEvent.ts**: 类型安全的事件系统
- **Helper.ts**: 通用辅助函数
- **适用场景**: 任何TypeScript游戏项目

#### 5. **网络通信** (`client/src/network/`, `server/src/`)
- WebSocket客户端/服务端
- MessagePack二进制序列化
- 心跳检测、自动重连
- **适用场景**: 任何需要实时多人联机的游戏

#### 6. **存储管理** (`client/src/storage/`)
- localStorage封装
- 自动序列化/反序列化
- **适用场景**: 任何需要本地存储的Web游戏

### 游戏特定模块（Game-Specific）

这些模块包含具体游戏逻辑，创建新游戏时需要修改或替换：

#### 1. **游戏逻辑** (`client/src/game/Game.ts`)
- 游戏状态管理
- 建筑系统、资源系统
- 游戏循环和Tick逻辑
- **需要修改**: 根据新游戏的玩法重写

#### 2. **UI组件** (`client/src/ui/`)
- 资源面板、建筑面板等
- **需要修改**: 根据新游戏的UI需求重新设计

#### 3. **类型定义** (`shared/src/types/GameTypes.ts`)
- 地形类型、建筑类型、资源类型
- 游戏状态接口
- **需要修改**: 定义新游戏的数据结构

#### 4. **六边形渲染器** (`client/src/core/render/HexRenderer.ts`)
- 瓦片渲染逻辑
- **可能需要修改**: 根据新游戏的视觉风格调整

### 如何基于此模板创建新游戏

1. **保留核心模块**: `shared/src/hex/`, `shared/src/utils/`, `client/src/core/`
2. **修改类型定义**: 编辑 `shared/src/types/GameTypes.ts`，定义新游戏的数据结构
3. **重写游戏逻辑**: 修改 `client/src/game/Game.ts`，实现新游戏的核心玩法
4. **设计UI**: 重新设计 `client/src/ui/` 中的组件
5. **调整渲染**: 根据需要修改 `HexRenderer.ts` 的渲染逻辑
6. **可选网络**: 如不需要多人联机，可删除 `server/` 和网络相关代码

## 快速开始

### 系统要求

在开始之前，请确保你的系统满足以下要求：

- **Node.js**: 20.0.0 或更高版本
- **pnpm**: 9.0.0 或更高版本（推荐使用 9.15.0）
- **操作系统**: Windows, macOS, 或 Linux
- **浏览器**: 支持 WebGL 的现代浏览器（Chrome, Firefox, Safari, Edge）

### 安装依赖

```bash
# 如果还没有安装 pnpm，先安装它
npm install -g pnpm

# 安装项目依赖
pnpm install
```

### 启动开发环境

```bash
# 启动客户端 (http://localhost:5173)
pnpm dev:client

# 启动服务端 (ws://localhost:8000)
pnpm dev:server

# 同时启动
pnpm dev
```

### 配置环境变量

复制 `client/.env.example` 到 `client/.env` 并配置：

```env
# 是否启用网络模式（连接到服务器）
VITE_ENABLE_NETWORK=false

# 服务器地址
VITE_SERVER_URL=ws://localhost:8000
```

**注意**: 默认为单机模式，如需启用多人联机，设置 `VITE_ENABLE_NETWORK=true` 并启动服务器。

### 构建

```bash
pnpm build
```

## 游戏操作

- **选择瓦片**: 点击地图上的瓦片
- **平移视角**: 拖动地图
- **缩放视角**: 鼠标滚轮
- **建造建筑**: 选择空瓦片后，点击底部的建筑按钮
- **升级建筑**: 选择已有建筑的瓦片，点击"Upgrade"按钮
- **拆除建筑**: 选择已有建筑的瓦片，点击"Demolish"按钮（返还50%资源）

## 建筑类型

| 建筑 | 成本 | 产量 | 说明 |
|------|------|------|------|
| 🌾 Farm | 木材×50, 石头×20 | +5 食物/tick | 生产食物 |
| 🪓 Lumber Mill | 木材×30, 石头×40 | +3 木材/tick | 生产木材 |
| ⛏️ Mine | 木材×40, 石头×60 | +2 石头, +1 金币/tick | 生产石头和金币 |
| 🏠 House | 木材×60, 石头×30 | +1 金币/tick | 生产金币 |
| 🏪 Warehouse | 木材×100, 石头×80 | 存储+100 | 增加存储容量 |

**升级说明**: 建筑可升级至5级，每级产量增加50%。升级成本为基础成本×(1.5^当前等级)，呈指数增长。

## 核心模块

### 六边形系统 (`shared/src/hex/`)

```typescript
import { Hex, Grid, Layout, pointToTile } from "@hex-game/shared";

// 创建网格
const grid = new Grid(30, 30, 40);

// 坐标转换
const pixel = grid.gridToPosition({ x: 5, y: 5 });
const gridPos = grid.positionToGrid(pixel);

// 获取邻居
const neighbors = grid.getNeighbors({ x: 5, y: 5 });

// 计算距离
const distance = grid.distance(0, 0, 5, 5);
```

### 动画系统 (`client/src/core/animation/`)

```typescript
import { Actions, Easing } from "@/core/animation";

// 移动动画
Actions.to(sprite, { x: 100, y: 200 }, 0.5, Easing.OutQuad).start();

// 序列动画
Actions.sequence(
  Actions.to(sprite, { alpha: 0 }, 0.3),
  Actions.delay(0.1),
  Actions.runFunc(() => sprite.destroy())
).start();

// 并行动画
Actions.parallel(
  Actions.to(sprite, { x: 100 }, 1),
  Actions.to(sprite, { y: 200 }, 1)
).start();
```

### 相机控制 (`client/src/core/render/Camera.ts`)

```typescript
import { Camera, WheelMode } from "@/core/render/Camera";

const camera = new Camera(app);
camera.setWorldSize(1000, 1000, 50);
camera.setZoomRange(0.5, 2);
camera.center = { x: 500, y: 500 };
```

## 技术栈

### 客户端
- Vite 5
- React 18
- TypeScript 5.5
- Pixi.js 7.4
- Tailwind CSS 3.4

### 服务端
- Node.js 20+
- WebSocket (ws)
- MessagePack

## 扩展

### 添加新地形

编辑 `shared/src/types/GameTypes.ts`:

```typescript
export enum TerrainType {
  Grass = "grass",
  Forest = "forest",
  // 添加新地形
  Swamp = "swamp",
}
```

### 添加新建筑

编辑 `shared/src/types/GameTypes.ts`:

```typescript
export enum BuildingType {
  Farm = "farm",
  // 添加新建筑
  Tower = "tower",
}
```

## 许可

MIT
