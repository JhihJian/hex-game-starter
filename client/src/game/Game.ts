/**
 * 游戏主类
 * 管理游戏的初始化、渲染和状态
 */

import { Application } from "pixi.js";
import {
  Grid,
  TypedEvent,
  type IGameState,
  type ITileData,
  type Tile,
  BuildingType,
  TerrainType,
  ResourceType,
  createInitialResources,
  createEmptyTile,
  DEFAULT_GAME_CONFIG,
  DEFAULT_CONNECTION_CONFIG,
  pointToTile,
} from "@hex-game/shared";
import { Camera } from "../core/render/Camera";
import { HexRenderer } from "../core/render/HexRenderer";
import { NetworkManager } from "../network/NetworkManager";
import { StorageManager } from "../storage/StorageManager";
import { ActionManager } from "../core/animation/ActionManager";
import { createActions } from "../core/animation/Actions";

export interface GameOptions {
  enableNetwork?: boolean;
  serverUrl?: string;
  enableAutoSave?: boolean;
  loadSavedState?: boolean;
}

export class Game {
  private app: Application;
  private camera: Camera;
  private hexRenderer: HexRenderer;
  private grid: Grid;
  private state: IGameState;
  private tickInterval: number | null = null;
  private autoSaveInterval: number | null = null;
  private network: NetworkManager | null = null;
  private enableNetwork: boolean;
  private enableAutoSave: boolean;
  private loadSavedState: boolean;
  private actionManager: ActionManager;
  public readonly actions: ReturnType<typeof createActions>;

  // 事件
  public readonly onStateChanged = new TypedEvent<IGameState>();
  public readonly onTileSelected = new TypedEvent<Tile | null>();

  constructor(private container: HTMLElement, options: GameOptions = {}) {
    this.enableNetwork = options.enableNetwork ?? false;
    this.enableAutoSave = options.enableAutoSave ?? true;
    this.loadSavedState = options.loadSavedState ?? true;

    // 创建动作管理器
    this.actionManager = new ActionManager();
    this.actions = createActions(this.actionManager);

    // 创建 Pixi 应用
    this.app = new Application({
      resizeTo: container,
      backgroundColor: 0x1a1a2e,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    // 创建网格
    this.grid = new Grid(
      DEFAULT_GAME_CONFIG.mapWidth,
      DEFAULT_GAME_CONFIG.mapHeight,
      DEFAULT_GAME_CONFIG.tileSize
    );

    // 初始化游戏状态
    this.state = this.createInitialState();

    // 创建相机
    this.camera = new Camera(this.app);
    this.app.stage.addChild(this.camera);

    // 创建六边形渲染器
    this.hexRenderer = new HexRenderer(this.grid, this.state);
    this.camera.addChild(this.hexRenderer);

    // 设置相机
    const maxPos = this.grid.maxPosition();
    this.camera.setWorldSize(maxPos.x + 100, maxPos.y + 100, 50);
    this.camera.setZoomRange(0.3, 2);

    // 监听点击事件
    this.camera.on("clicked", this.onClicked.bind(this));

    // 初始化网络管理器
    if (this.enableNetwork) {
      this.network = new NetworkManager(
        options.serverUrl ? { ...DEFAULT_CONNECTION_CONFIG, url: options.serverUrl } : undefined
      );
      this.setupNetworkHandlers();
    }
  }

  private setupNetworkHandlers(): void {
    if (!this.network) return;

    this.network.onConnected.on(() => {
      console.log("🎮 Connected to game server");
    });

    this.network.onDisconnected.on(() => {
      console.log("🎮 Disconnected from game server");
    });

    this.network.onWelcome.on((msg) => {
      console.log(`🎮 Welcome! Player ID: ${msg.playerId}`);
      this.state.playerId = msg.playerId;
      this.onStateChanged.emit(this.state);
    });

    this.network.onChat.on((msg) => {
      console.log(`💬 ${msg.playerName}: ${msg.content}`);
    });

    this.network.onError.on((error) => {
      console.error("🎮 Network error:", error);
    });
  }

  async init(): Promise<void> {
    // 添加画布到容器
    this.container.appendChild(this.app.view as HTMLCanvasElement);

    // 尝试加载保存的游戏状态
    if (this.loadSavedState && StorageManager.hasSavedState()) {
      const savedState = StorageManager.loadState();
      if (savedState) {
        // 更新state的属性，而不是替换整个对象
        this.state.id = savedState.id;
        this.state.playerId = savedState.playerId;
        this.state.tick = savedState.tick;
        this.state.resources = savedState.resources;
        this.state.tiles = savedState.tiles;
        this.state.selectedTile = savedState.selectedTile;
        this.state.mapWidth = savedState.mapWidth;
        this.state.mapHeight = savedState.mapHeight;
        console.log("📂 Loaded saved game state");
      }
    }

    // 初始化渲染器
    this.hexRenderer.init();

    // 居中相机
    const center = this.grid.center();
    this.camera.center = this.grid.gridToPosition(center);

    // 启用相机
    this.camera.onEnable();

    // 监听相机移动事件，更新可见瓦片
    this.camera.on("moved", () => {
      this.updateVisibleTiles();
    });

    // 初始化可见瓦片
    this.updateVisibleTiles();

    // 连接到服务器
    if (this.enableNetwork && this.network) {
      this.network.connect();
    }

    // 开始游戏循环
    this.startGameLoop();

    // 启动动作更新循环
    this.app.ticker.add((delta) => {
      // Pixi ticker delta 是帧数，转换为秒
      this.actionManager.tick(delta / 60);
    });

    // 启动自动保存
    if (this.enableAutoSave) {
      this.startAutoSave();
    }

    // 监听窗口大小变化
    window.addEventListener("resize", this.onResize.bind(this));
  }

  private createInitialState(): IGameState {
    const tiles = new Map<Tile, ITileData>();

    // 生成地图
    this.grid.forEach((point) => {
      const tile = pointToTile(point);
      const terrain = this.generateTerrain(point.x, point.y);
      tiles.set(tile, createEmptyTile(terrain));
    });

    return {
      id: crypto.randomUUID(),
      playerId: "local",
      tick: 0,
      resources: createInitialResources(),
      tiles,
      selectedTile: null,
      mapWidth: DEFAULT_GAME_CONFIG.mapWidth,
      mapHeight: DEFAULT_GAME_CONFIG.mapHeight,
    };
  }

  private generateTerrain(x: number, y: number): TerrainType {
    // 简单的噪声生成
    const noise = Math.sin(x * 0.3) * Math.cos(y * 0.3) + Math.sin(x * 0.1 + y * 0.1);

    if (noise < -0.5) return TerrainType.Water;
    if (noise < -0.2) return TerrainType.Desert;
    if (noise < 0.3) return TerrainType.Grass;
    if (noise < 0.6) return TerrainType.Forest;
    return TerrainType.Mountain;
  }

  private startGameLoop(): void {
    this.tickInterval = window.setInterval(() => {
      this.tick();
    }, DEFAULT_GAME_CONFIG.tickInterval);
  }

  private startAutoSave(): void {
    this.autoSaveInterval = window.setInterval(() => {
      this.saveGame();
    }, 30000); // 每30秒自动保存
  }

  private tick(): void {
    this.state.tick++;

    // 处理资源生产
    this.state.tiles.forEach((tileData) => {
      if (tileData.building !== BuildingType.None) {
        this.processProduction(tileData);
      }
    });

    this.onStateChanged.emit(this.state);
  }

  private processProduction(tileData: ITileData): void {
    const baseProduction = this.getBuildingProduction(tileData.building);
    // 建筑等级影响产量（每级增加50%）
    const multiplier = 1 + (tileData.buildingLevel - 1) * 0.5;
    for (const [resource, amount] of Object.entries(baseProduction)) {
      this.state.resources[resource as ResourceType] += Math.floor(amount * multiplier);
    }
  }

  private getBuildingProduction(building: BuildingType): Partial<Record<ResourceType, number>> {
    switch (building) {
      case BuildingType.Farm:
        return { [ResourceType.Food]: 5 };
      case BuildingType.LumberMill:
        return { [ResourceType.Wood]: 3 };
      case BuildingType.Mine:
        return { [ResourceType.Stone]: 2, [ResourceType.Gold]: 1 };
      case BuildingType.House:
        return { [ResourceType.Gold]: 1 };
      default:
        return {};
    }
  }

  private onClicked(e: { global: { x: number; y: number } }): void {
    const worldPos = this.camera.screenToWorld({ x: e.global.x, y: e.global.y });
    const gridPos = this.grid.positionToGrid(worldPos);

    if (this.grid.isValid(gridPos)) {
      const tile = pointToTile(gridPos);
      this.state.selectedTile = tile;
      this.hexRenderer.setSelectedTile(tile);
      this.onTileSelected.emit(tile);
      this.onStateChanged.emit(this.state);
    }
  }

  private onResize(): void {
    this.app.resize();
    this.camera.onResize(this.app.screen.width, this.app.screen.height);
    this.updateVisibleTiles();
  }

  private updateVisibleTiles(): void {
    const viewRect = this.camera.visibleWorldRect();
    this.hexRenderer.updateVisibleTiles(viewRect);
  }

  public getState(): IGameState {
    return this.state;
  }

  public buildAt(tile: Tile, building: BuildingType): boolean {
    const tileData = this.state.tiles.get(tile);
    if (!tileData) return false;

    // 检查是否可以建造
    if (tileData.terrain === TerrainType.Water || tileData.terrain === TerrainType.Mountain) {
      console.warn("Cannot build on water or mountain");
      return false;
    }

    // 检查是否已有建筑
    if (tileData.building !== BuildingType.None) {
      console.warn("Tile already has a building");
      return false;
    }

    // 检查资源
    const cost = this.getBuildingCost(building);
    for (const [resource, amount] of Object.entries(cost)) {
      if (this.state.resources[resource as ResourceType] < amount) {
        console.warn(`Not enough ${resource}`);
        return false;
      }
    }

    // 扣除资源
    for (const [resource, amount] of Object.entries(cost)) {
      this.state.resources[resource as ResourceType] -= amount;
    }

    // 放置建筑
    tileData.building = building;
    tileData.buildingLevel = 1;

    this.hexRenderer.updateTile(tile);
    this.onStateChanged.emit(this.state);
    console.log(`Built building at tile ${tile}`);
    return true;
  }

  public upgradeBuilding(tile: Tile): boolean {
    const tileData = this.state.tiles.get(tile);
    if (!tileData) return false;

    // 检查是否有建筑
    if (tileData.building === BuildingType.None) {
      console.warn("No building to upgrade");
      return false;
    }

    // 检查是否已达到最大等级
    const maxLevel = 5;
    if (tileData.buildingLevel >= maxLevel) {
      console.warn("Building is already at max level");
      return false;
    }

    // 计算升级成本（基础成本 * 等级）
    const baseCost = this.getBuildingCost(tileData.building);
    const upgradeCost: Partial<Record<ResourceType, number>> = {};
    for (const [resource, amount] of Object.entries(baseCost)) {
      upgradeCost[resource as ResourceType] = amount * tileData.buildingLevel;
    }

    // 检查资源
    for (const [resource, amount] of Object.entries(upgradeCost)) {
      if (this.state.resources[resource as ResourceType] < amount) {
        console.warn(`Not enough ${resource} to upgrade`);
        return false;
      }
    }

    // 扣除资源
    for (const [resource, amount] of Object.entries(upgradeCost)) {
      this.state.resources[resource as ResourceType] -= amount;
    }

    // 升级建筑
    tileData.buildingLevel++;

    this.hexRenderer.updateTile(tile);
    this.onStateChanged.emit(this.state);
    console.log(`Upgraded building to level ${tileData.buildingLevel}`);
    return true;
  }

  public demolishBuilding(tile: Tile): boolean {
    const tileData = this.state.tiles.get(tile);
    if (!tileData) return false;

    // 检查是否有建筑
    if (tileData.building === BuildingType.None) {
      console.warn("No building to demolish");
      return false;
    }

    // 返还部分资源（50%）
    const baseCost = this.getBuildingCost(tileData.building);
    const totalCost: Partial<Record<ResourceType, number>> = {};

    // 计算总投入成本（建造成本 + 所有升级成本）
    for (const [resource, amount] of Object.entries(baseCost)) {
      let total = amount; // 建造成本
      // 加上升级成本
      for (let level = 1; level < tileData.buildingLevel; level++) {
        total += amount * level;
      }
      totalCost[resource as ResourceType] = Math.floor(total * 0.5); // 返还50%
    }

    // 返还资源
    for (const [resource, amount] of Object.entries(totalCost)) {
      this.state.resources[resource as ResourceType] += amount;
    }

    // 拆除建筑
    tileData.building = BuildingType.None;
    tileData.buildingLevel = 0;

    this.hexRenderer.updateTile(tile);
    this.onStateChanged.emit(this.state);
    console.log("Demolished building, refunded resources");
    return true;
  }

  private getBuildingCost(building: BuildingType): Partial<Record<ResourceType, number>> {
    switch (building) {
      case BuildingType.Farm:
        return { [ResourceType.Wood]: 20 };
      case BuildingType.LumberMill:
        return { [ResourceType.Wood]: 10, [ResourceType.Stone]: 5 };
      case BuildingType.Mine:
        return { [ResourceType.Wood]: 30, [ResourceType.Stone]: 10 };
      case BuildingType.House:
        return { [ResourceType.Wood]: 25, [ResourceType.Stone]: 15 };
      case BuildingType.Warehouse:
        return { [ResourceType.Wood]: 40, [ResourceType.Stone]: 20 };
      default:
        return {};
    }
  }

  public saveGame(): boolean {
    return StorageManager.saveState(this.state);
  }

  public loadGame(): boolean {
    const savedState = StorageManager.loadState();
    if (savedState) {
      this.state = savedState;
      this.hexRenderer.updateAllTiles();
      this.onStateChanged.emit(this.state);
      return true;
    }
    return false;
  }

  public clearSave(): void {
    StorageManager.clearState();
  }

  public destroy(): void {
    // 保存游戏状态
    if (this.enableAutoSave) {
      this.saveGame();
    }

    if (this.tickInterval) {
      clearInterval(this.tickInterval);
    }
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
    }
    if (this.network) {
      this.network.disconnect();
    }
    // 停止所有动作
    this.actionManager.stopAll();
    window.removeEventListener("resize", this.onResize.bind(this));
    this.camera.onDisable();
    this.app.destroy(true, { children: true });
  }

  public getNetwork(): NetworkManager | null {
    return this.network;
  }
}
