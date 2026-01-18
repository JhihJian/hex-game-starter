/**
 * 瓦片信息面板
 * 显示选中瓦片的地形和建筑信息
 */

import { TerrainType, BuildingType, type ITileData } from "@hex-game/shared";
import { Panel } from "../components/Panel";
import {
  TERRAIN_NAMES,
  TERRAIN_ICONS,
  BUILDING_NAMES,
  BUILDING_ICONS,
} from "../../constants/game";

interface TileInfoPanelProps {
  tileData: ITileData;
}

export function TileInfoPanel({ tileData }: TileInfoPanelProps) {
  return (
    <Panel className="min-w-[200px]">
      <h2 className="text-lg font-bold text-white mb-4">瓦片信息</h2>

      <div className="space-y-3">
        {/* 地形 */}
        <div>
          <div className="text-white/50 text-sm mb-1">地形</div>
          <div className="flex items-center gap-2">
            <span className="text-xl">{TERRAIN_ICONS[tileData.terrain]}</span>
            <span className="text-white">{TERRAIN_NAMES[tileData.terrain]}</span>
          </div>
        </div>

        {/* 建筑 */}
        <div>
          <div className="text-white/50 text-sm mb-1">建筑</div>
          {tileData.building !== BuildingType.None ? (
            <div className="flex items-center gap-2">
              <span className="text-xl">{BUILDING_ICONS[tileData.building]}</span>
              <span className="text-white">
                {BUILDING_NAMES[tileData.building]} (Lv.{tileData.buildingLevel})
              </span>
            </div>
          ) : (
            <span className="text-white/50">空地</span>
          )}
        </div>

        {/* 可建造提示 */}
        {tileData.building === BuildingType.None && (
          <div className="text-sm">
            {tileData.terrain === TerrainType.Water || tileData.terrain === TerrainType.Mountain ? (
              <span className="text-game-accent">无法建造</span>
            ) : (
              <span className="text-green-400">可以建造</span>
            )}
          </div>
        )}
      </div>
    </Panel>
  );
}
