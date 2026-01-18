/**
 * 建筑管理面板
 * 用于升级和拆除已有建筑
 */

import {
  BuildingType,
  ResourceType,
  type ITileData,
  type PlayerResources,
} from "@hex-game/shared";

interface BuildingManagementPanelProps {
  tileData: ITileData;
  resources: PlayerResources;
  onUpgrade: () => void;
  onDemolish: () => void;
}

const BUILDING_NAMES: Record<BuildingType, string> = {
  [BuildingType.None]: "None",
  [BuildingType.Farm]: "Farm",
  [BuildingType.LumberMill]: "Lumber Mill",
  [BuildingType.Mine]: "Mine",
  [BuildingType.Warehouse]: "Warehouse",
  [BuildingType.House]: "House",
};

const BUILDING_ICONS: Record<BuildingType, string> = {
  [BuildingType.None]: "",
  [BuildingType.Farm]: "🌾",
  [BuildingType.LumberMill]: "🪓",
  [BuildingType.Mine]: "⛏️",
  [BuildingType.Warehouse]: "🏪",
  [BuildingType.House]: "🏠",
};

const RESOURCE_ICONS: Record<ResourceType, string> = {
  [ResourceType.Wood]: "🪵",
  [ResourceType.Stone]: "🪨",
  [ResourceType.Food]: "🌾",
  [ResourceType.Gold]: "💰",
};

// 建筑基础成本
const BUILDING_BASE_COST: Record<BuildingType, Partial<Record<ResourceType, number>>> = {
  [BuildingType.None]: {},
  [BuildingType.Farm]: { [ResourceType.Wood]: 20 },
  [BuildingType.LumberMill]: { [ResourceType.Wood]: 10, [ResourceType.Stone]: 5 },
  [BuildingType.Mine]: { [ResourceType.Wood]: 30, [ResourceType.Stone]: 10 },
  [BuildingType.House]: { [ResourceType.Wood]: 25, [ResourceType.Stone]: 15 },
  [BuildingType.Warehouse]: { [ResourceType.Wood]: 40, [ResourceType.Stone]: 20 },
};

// 建筑基础产量
const BUILDING_BASE_PRODUCTION: Record<BuildingType, string> = {
  [BuildingType.None]: "",
  [BuildingType.Farm]: "+5 Food/tick",
  [BuildingType.LumberMill]: "+3 Wood/tick",
  [BuildingType.Mine]: "+2 Stone, +1 Gold/tick",
  [BuildingType.House]: "+1 Gold/tick",
  [BuildingType.Warehouse]: "Storage +100",
};

export function BuildingManagementPanel({
  tileData,
  resources,
  onUpgrade,
  onDemolish,
}: BuildingManagementPanelProps) {
  // 只在有建筑时显示
  if (tileData.building === BuildingType.None) {
    return null;
  }

  const maxLevel = 5;
  const canUpgrade = tileData.buildingLevel < maxLevel;

  // 计算升级成本
  const baseCost = BUILDING_BASE_COST[tileData.building];
  const upgradeCost: Partial<Record<ResourceType, number>> = {};
  for (const [resource, amount] of Object.entries(baseCost)) {
    upgradeCost[resource as ResourceType] = amount * tileData.buildingLevel;
  }

  // 检查是否有足够资源升级
  const canAffordUpgrade = Object.entries(upgradeCost).every(
    ([resource, amount]) => resources[resource as ResourceType] >= amount
  );

  // 计算当前产量（考虑等级加成）
  const multiplier = 1 + (tileData.buildingLevel - 1) * 0.5;
  const currentProduction = BUILDING_BASE_PRODUCTION[tileData.building];

  return (
    <div className="panel p-4 min-w-[250px]">
      <h2 className="text-lg font-bold text-white mb-3 text-center">Manage Building</h2>

      {/* 建筑信息 */}
      <div className="mb-4 p-3 bg-black/30 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-3xl">{BUILDING_ICONS[tileData.building]}</span>
          <div>
            <div className="text-white font-bold">{BUILDING_NAMES[tileData.building]}</div>
            <div className="text-white/70 text-sm">Level {tileData.buildingLevel}</div>
          </div>
        </div>

        {/* 产量信息 */}
        <div className="text-sm text-white/80 mt-2">
          <div className="text-white/50">Production:</div>
          <div className="text-green-400">
            {currentProduction} (×{multiplier.toFixed(1)})
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="space-y-2">
        {/* 升级按钮 */}
        <button
          onClick={onUpgrade}
          disabled={!canUpgrade || !canAffordUpgrade}
          className={`
            w-full p-3 rounded-lg border-2 transition-all
            ${
              canUpgrade && canAffordUpgrade
                ? "border-blue-500 hover:bg-blue-500/20 cursor-pointer"
                : "border-gray-600 opacity-50 cursor-not-allowed"
            }
          `}
        >
          <div className="text-white font-medium mb-1">
            {canUpgrade ? `Upgrade to Level ${tileData.buildingLevel + 1}` : "Max Level"}
          </div>

          {canUpgrade && (
            <div className="flex gap-2 justify-center text-xs">
              {Object.entries(upgradeCost).map(([resource, amount]) => (
                <span
                  key={resource}
                  className={`
                    flex items-center gap-0.5
                    ${resources[resource as ResourceType] >= amount ? "text-green-400" : "text-red-400"}
                  `}
                >
                  {RESOURCE_ICONS[resource as ResourceType]}
                  {amount}
                </span>
              ))}
            </div>
          )}
        </button>

        {/* 拆除按钮 */}
        <button
          onClick={onDemolish}
          className="
            w-full p-3 rounded-lg border-2 border-red-500
            hover:bg-red-500/20 cursor-pointer transition-all
          "
        >
          <div className="text-white font-medium">Demolish</div>
          <div className="text-xs text-white/70 mt-1">Refund 50% of resources</div>
        </button>
      </div>
    </div>
  );
}
