/**
 * 建造面板
 * 显示可建造的建筑选项
 */

import {
  BuildingType,
  ResourceType,
  TerrainType,
  type ITileData,
  type PlayerResources,
} from "@hex-game/shared";
import { Panel } from "../components/Panel";
import {
  BUILDING_NAMES,
  BUILDING_ICONS,
  BUILDING_DESCRIPTIONS,
  BUILDING_COSTS,
  RESOURCE_ICONS,
  canAfford,
} from "../../constants/game";

interface BuildingPanelProps {
  tileData: ITileData;
  resources: PlayerResources;
  onBuild: (building: BuildingType) => void;
}

// 可建造的建筑列表
const BUILDABLE_TYPES = [
  BuildingType.Farm,
  BuildingType.LumberMill,
  BuildingType.Mine,
  BuildingType.House,
  BuildingType.Warehouse,
];

export function BuildingPanel({ tileData, resources, onBuild }: BuildingPanelProps) {
  // 检查是否可以建造
  const canBuildOnTerrain =
    tileData.terrain !== TerrainType.Water && tileData.terrain !== TerrainType.Mountain;
  const hasBuilding = tileData.building !== BuildingType.None;

  if (!canBuildOnTerrain || hasBuilding) {
    return null;
  }

  return (
    <Panel className="max-w-[600px]">
      <h2 className="text-lg font-bold text-white mb-4 text-center">建造建筑</h2>

      <div className="flex gap-3 flex-wrap justify-center">
        {BUILDABLE_TYPES.map((buildingType) => {
          const cost = BUILDING_COSTS[buildingType];
          const affordable = canAfford(resources, cost);

          return (
            <button
              key={buildingType}
              onClick={() => affordable && onBuild(buildingType)}
              disabled={!affordable}
              className={`
                flex flex-col items-center p-3 rounded-lg border-2 transition-all
                min-w-[110px]
                ${
                  affordable
                    ? "border-primary-500 hover:bg-primary-500/20 cursor-pointer"
                    : "border-gray-600 opacity-50 cursor-not-allowed"
                }
              `}
              title={BUILDING_DESCRIPTIONS[buildingType]}
            >
              <span className="text-3xl mb-2">{BUILDING_ICONS[buildingType]}</span>
              <span className="text-white text-sm font-medium mb-1">
                {BUILDING_NAMES[buildingType]}
              </span>
              <span className="text-white/60 text-xs mb-2">
                {BUILDING_DESCRIPTIONS[buildingType]}
              </span>

              {/* 成本 */}
              <div className="flex gap-1.5 text-xs">
                {Object.entries(cost).map(([resource, amount]) => (
                  <span
                    key={resource}
                    className={`
                      flex items-center gap-0.5
                      ${
                        resources[resource as ResourceType] >= amount
                          ? "text-green-400"
                          : "text-red-400"
                      }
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
    </Panel>
  );
}
