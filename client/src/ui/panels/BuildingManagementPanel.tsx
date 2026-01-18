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
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import {
  BUILDING_NAMES,
  BUILDING_ICONS,
  BUILDING_DESCRIPTIONS,
  RESOURCE_ICONS,
  getUpgradeCost,
  canAfford,
} from "../../constants/game";

interface BuildingManagementPanelProps {
  tileData: ITileData;
  resources: PlayerResources;
  onUpgrade: () => void;
  onDemolish: () => void;
}

const MAX_LEVEL = 5;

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

  const canUpgrade = tileData.buildingLevel < MAX_LEVEL;
  const upgradeCost = getUpgradeCost(tileData.building, tileData.buildingLevel);
  const canAffordUpgrade = canAfford(resources, upgradeCost);

  // 计算当前产量（考虑等级加成）
  const multiplier = 1 + (tileData.buildingLevel - 1) * 0.5;

  return (
    <Panel className="min-w-[280px]">
      <h2 className="text-lg font-bold text-white mb-4 text-center">建筑管理</h2>

      {/* 建筑信息 */}
      <div className="mb-4 p-3 bg-black/30 rounded-lg">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">{BUILDING_ICONS[tileData.building]}</span>
          <div>
            <div className="text-white font-bold text-lg">
              {BUILDING_NAMES[tileData.building]}
            </div>
            <div className="text-white/70 text-sm">等级 {tileData.buildingLevel}</div>
          </div>
        </div>

        {/* 产量信息 */}
        <div className="text-sm text-white/80 mt-3 pt-3 border-t border-white/10">
          <div className="text-white/50 mb-1">产量</div>
          <div className="text-green-400">
            {BUILDING_DESCRIPTIONS[tileData.building]} (×{multiplier.toFixed(1)})
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="space-y-2">
        {/* 升级按钮 */}
        <div>
          <Button
            variant="primary"
            fullWidth
            onClick={onUpgrade}
            disabled={!canUpgrade || !canAffordUpgrade}
            className="py-3"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-medium">
                {canUpgrade ? `升级到等级 ${tileData.buildingLevel + 1}` : "已达最高等级"}
              </span>

              {canUpgrade && Object.keys(upgradeCost).length > 0 && (
                <div className="flex gap-2 text-xs">
                  {Object.entries(upgradeCost).map(([resource, amount]) => (
                    <span
                      key={resource}
                      className={`
                        flex items-center gap-0.5
                        ${
                          resources[resource as ResourceType] >= amount
                            ? "text-green-300"
                            : "text-red-300"
                        }
                      `}
                    >
                      {RESOURCE_ICONS[resource as ResourceType]}
                      {amount}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Button>
        </div>

        {/* 拆除按钮 */}
        <Button variant="danger" fullWidth onClick={onDemolish} className="py-3">
          <div className="flex flex-col items-center gap-1">
            <span className="font-medium">拆除建筑</span>
            <span className="text-xs text-white/70">返还 50% 资源</span>
          </div>
        </Button>
      </div>
    </Panel>
  );
}
