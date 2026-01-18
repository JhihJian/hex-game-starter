/**
 * 建造面板
 */

import {
  BuildingType,
  ResourceType,
  TerrainType,
  type ITileData,
  type PlayerResources,
} from "@hex-game/shared";

interface BuildingPanelProps {
  tileData: ITileData;
  resources: PlayerResources;
  onBuild: (building: BuildingType) => void;
}

interface BuildingOption {
  type: BuildingType;
  name: string;
  icon: string;
  cost: Partial<Record<ResourceType, number>>;
  description: string;
}

const BUILDING_OPTIONS: BuildingOption[] = [
  {
    type: BuildingType.Farm,
    name: "Farm",
    icon: "🌾",
    cost: { [ResourceType.Wood]: 20 },
    description: "+5 Food/tick",
  },
  {
    type: BuildingType.LumberMill,
    name: "Lumber Mill",
    icon: "🪓",
    cost: { [ResourceType.Wood]: 10, [ResourceType.Stone]: 5 },
    description: "+3 Wood/tick",
  },
  {
    type: BuildingType.Mine,
    name: "Mine",
    icon: "⛏️",
    cost: { [ResourceType.Wood]: 30, [ResourceType.Stone]: 10 },
    description: "+2 Stone, +1 Gold/tick",
  },
  {
    type: BuildingType.House,
    name: "House",
    icon: "🏠",
    cost: { [ResourceType.Wood]: 25, [ResourceType.Stone]: 15 },
    description: "+1 Gold/tick",
  },
  {
    type: BuildingType.Warehouse,
    name: "Warehouse",
    icon: "🏪",
    cost: { [ResourceType.Wood]: 40, [ResourceType.Stone]: 20 },
    description: "Storage +100",
  },
];

const RESOURCE_ICONS: Record<ResourceType, string> = {
  [ResourceType.Wood]: "🪵",
  [ResourceType.Stone]: "🪨",
  [ResourceType.Food]: "🌾",
  [ResourceType.Gold]: "💰",
};

export function BuildingPanel({ tileData, resources, onBuild }: BuildingPanelProps) {
  // 检查是否可以建造
  const canBuildOnTerrain =
    tileData.terrain !== TerrainType.Water && tileData.terrain !== TerrainType.Mountain;
  const hasBuilding = tileData.building !== BuildingType.None;

  if (!canBuildOnTerrain || hasBuilding) {
    return null;
  }

  const canAfford = (cost: Partial<Record<ResourceType, number>>): boolean => {
    return Object.entries(cost).every(
      ([resource, amount]) => resources[resource as ResourceType] >= amount
    );
  };

  return (
    <div className="panel p-4">
      <h2 className="text-lg font-bold text-white mb-3 text-center">Build</h2>

      <div className="flex gap-2">
        {BUILDING_OPTIONS.map((option) => {
          const affordable = canAfford(option.cost);

          return (
            <button
              key={option.type}
              onClick={() => affordable && onBuild(option.type)}
              disabled={!affordable}
              className={`
                flex flex-col items-center p-3 rounded-lg border-2 transition-all
                min-w-[100px]
                ${
                  affordable
                    ? "border-primary-500 hover:bg-primary-500/20 cursor-pointer"
                    : "border-gray-600 opacity-50 cursor-not-allowed"
                }
              `}
              title={option.description}
            >
              <span className="text-2xl mb-1">{option.icon}</span>
              <span className="text-white text-sm font-medium">{option.name}</span>

              {/* 成本 */}
              <div className="flex gap-1 mt-2 text-xs">
                {Object.entries(option.cost).map(([resource, amount]) => (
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
            </button>
          );
        })}
      </div>
    </div>
  );
}
