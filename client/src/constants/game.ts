/**
 * 游戏相关常量定义
 * 统一管理所有游戏数据的显示名称、图标等
 */

import { TerrainType, BuildingType, ResourceType } from "@hex-game/shared";

// ==================== 地形相关 ====================

export const TERRAIN_NAMES: Record<TerrainType, string> = {
  [TerrainType.Grass]: "草地",
  [TerrainType.Forest]: "森林",
  [TerrainType.Mountain]: "山脉",
  [TerrainType.Water]: "水域",
  [TerrainType.Desert]: "沙漠",
  [TerrainType.Snow]: "雪地",
};

export const TERRAIN_ICONS: Record<TerrainType, string> = {
  [TerrainType.Grass]: "🌿",
  [TerrainType.Forest]: "🌲",
  [TerrainType.Mountain]: "⛰️",
  [TerrainType.Water]: "🌊",
  [TerrainType.Desert]: "🏜️",
  [TerrainType.Snow]: "❄️",
};

// ==================== 建筑相关 ====================

export const BUILDING_NAMES: Record<BuildingType, string> = {
  [BuildingType.None]: "无",
  [BuildingType.Farm]: "农场",
  [BuildingType.LumberMill]: "伐木场",
  [BuildingType.Mine]: "矿场",
  [BuildingType.Warehouse]: "仓库",
  [BuildingType.House]: "房屋",
};

export const BUILDING_ICONS: Record<BuildingType, string> = {
  [BuildingType.None]: "⬜",
  [BuildingType.Farm]: "🌾",
  [BuildingType.LumberMill]: "🪓",
  [BuildingType.Mine]: "⛏️",
  [BuildingType.Warehouse]: "🏪",
  [BuildingType.House]: "🏠",
};

export const BUILDING_DESCRIPTIONS: Record<BuildingType, string> = {
  [BuildingType.None]: "",
  [BuildingType.Farm]: "生产食物",
  [BuildingType.LumberMill]: "生产木材",
  [BuildingType.Mine]: "生产石头和金币",
  [BuildingType.Warehouse]: "增加存储容量",
  [BuildingType.House]: "提供住房，生产金币",
};

// ==================== 资源相关 ====================

export const RESOURCE_NAMES: Record<ResourceType, string> = {
  [ResourceType.Wood]: "木材",
  [ResourceType.Stone]: "石头",
  [ResourceType.Food]: "食物",
  [ResourceType.Gold]: "金币",
};

export const RESOURCE_ICONS: Record<ResourceType, string> = {
  [ResourceType.Wood]: "🪵",
  [ResourceType.Stone]: "🪨",
  [ResourceType.Food]: "🍖",
  [ResourceType.Gold]: "💰",
};

// ==================== 建筑成本 ====================

export const BUILDING_COSTS: Record<BuildingType, Partial<Record<ResourceType, number>>> = {
  [BuildingType.None]: {},
  [BuildingType.Farm]: {
    [ResourceType.Wood]: 50,
    [ResourceType.Stone]: 20,
  },
  [BuildingType.LumberMill]: {
    [ResourceType.Wood]: 30,
    [ResourceType.Stone]: 40,
  },
  [BuildingType.Mine]: {
    [ResourceType.Wood]: 40,
    [ResourceType.Stone]: 60,
  },
  [BuildingType.Warehouse]: {
    [ResourceType.Wood]: 100,
    [ResourceType.Stone]: 80,
  },
  [BuildingType.House]: {
    [ResourceType.Wood]: 60,
    [ResourceType.Stone]: 30,
  },
};

// ==================== 升级成本 ====================

/**
 * 计算建筑升级成本
 * 每级成本为基础成本 * (1.5 ^ 当前等级)
 */
export function getUpgradeCost(
  building: BuildingType,
  currentLevel: number
): Partial<Record<ResourceType, number>> {
  const baseCost = BUILDING_COSTS[building];
  const multiplier = Math.pow(1.5, currentLevel);

  const upgradeCost: Partial<Record<ResourceType, number>> = {};
  for (const [resource, amount] of Object.entries(baseCost)) {
    upgradeCost[resource as ResourceType] = Math.floor(amount * multiplier);
  }

  return upgradeCost;
}

/**
 * 检查是否有足够的资源
 */
export function canAfford(
  resources: Partial<Record<ResourceType, number>>,
  cost: Partial<Record<ResourceType, number>>
): boolean {
  for (const [resource, amount] of Object.entries(cost)) {
    if ((resources[resource as ResourceType] || 0) < amount) {
      return false;
    }
  }
  return true;
}
