/**
 * 游戏核心类型定义
 */

import type { Tile } from "../hex/Grid";

/** 地形类型 */
export enum TerrainType {
  Grass = "grass",
  Forest = "forest",
  Mountain = "mountain",
  Water = "water",
  Desert = "desert",
  Snow = "snow",
}

/** 建筑类型 */
export enum BuildingType {
  None = "none",
  Farm = "farm",
  LumberMill = "lumber_mill",
  Mine = "mine",
  Warehouse = "warehouse",
  House = "house",
}

/** 资源类型 */
export enum ResourceType {
  Wood = "wood",
  Stone = "stone",
  Food = "food",
  Gold = "gold",
}

/** 瓦片数据 */
export interface ITileData {
  terrain: TerrainType;
  building: BuildingType;
  buildingLevel: number;
  resources: Partial<Record<ResourceType, number>>;
  explored: boolean;
}

/** 玩家资源 */
export type PlayerResources = Record<ResourceType, number>;

/** 游戏状态 */
export interface IGameState {
  id: string;
  playerId: string;
  tick: number;
  resources: PlayerResources;
  tiles: Map<Tile, ITileData>;
  selectedTile: Tile | null;
  mapWidth: number;
  mapHeight: number;
}

/** 游戏配置 */
export interface IGameConfig {
  mapWidth: number;
  mapHeight: number;
  tileSize: number;
  tickInterval: number;
  initialResources: PlayerResources;
}

/** 建筑定义 */
export interface IBuildingDefinition {
  type: BuildingType;
  name: string;
  description: string;
  cost: Partial<PlayerResources>;
  production: Partial<PlayerResources>;
  consumption: Partial<PlayerResources>;
  maxLevel: number;
  allowedTerrain: TerrainType[];
}

/** 默认游戏配置 */
export const DEFAULT_GAME_CONFIG: IGameConfig = {
  mapWidth: 30,
  mapHeight: 30,
  tileSize: 40,
  tickInterval: 1000,
  initialResources: {
    [ResourceType.Wood]: 100,
    [ResourceType.Stone]: 50,
    [ResourceType.Food]: 200,
    [ResourceType.Gold]: 0,
  },
};

/** 创建初始资源 */
export function createInitialResources(): PlayerResources {
  return { ...DEFAULT_GAME_CONFIG.initialResources };
}

/** 创建空瓦片 */
export function createEmptyTile(terrain: TerrainType = TerrainType.Grass): ITileData {
  return {
    terrain,
    building: BuildingType.None,
    buildingLevel: 0,
    resources: {},
    explored: false,
  };
}
