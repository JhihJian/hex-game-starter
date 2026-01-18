/**
 * 瓦片信息面板
 */

import { TerrainType, BuildingType, type ITileData } from "@hex-game/shared";

interface TileInfoPanelProps {
  tileData: ITileData;
}

const TERRAIN_NAMES: Record<TerrainType, string> = {
  [TerrainType.Grass]: "Grassland",
  [TerrainType.Forest]: "Forest",
  [TerrainType.Mountain]: "Mountain",
  [TerrainType.Water]: "Water",
  [TerrainType.Desert]: "Desert",
  [TerrainType.Snow]: "Snow",
};

const TERRAIN_ICONS: Record<TerrainType, string> = {
  [TerrainType.Grass]: "🌿",
  [TerrainType.Forest]: "🌲",
  [TerrainType.Mountain]: "⛰️",
  [TerrainType.Water]: "🌊",
  [TerrainType.Desert]: "🏜️",
  [TerrainType.Snow]: "❄️",
};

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

export function TileInfoPanel({ tileData }: TileInfoPanelProps) {
  return (
    <div className="panel p-4 min-w-[180px]">
      <h2 className="text-lg font-bold text-white mb-3">Tile Info</h2>

      <div className="space-y-3">
        {/* 地形 */}
        <div>
          <div className="text-white/50 text-sm mb-1">Terrain</div>
          <div className="flex items-center gap-2">
            <span className="text-xl">{TERRAIN_ICONS[tileData.terrain]}</span>
            <span className="text-white">{TERRAIN_NAMES[tileData.terrain]}</span>
          </div>
        </div>

        {/* 建筑 */}
        <div>
          <div className="text-white/50 text-sm mb-1">Building</div>
          {tileData.building !== BuildingType.None ? (
            <div className="flex items-center gap-2">
              <span className="text-xl">{BUILDING_ICONS[tileData.building]}</span>
              <span className="text-white">
                {BUILDING_NAMES[tileData.building]} (Lv.{tileData.buildingLevel})
              </span>
            </div>
          ) : (
            <span className="text-white/50">Empty</span>
          )}
        </div>

        {/* 可建造提示 */}
        {tileData.building === BuildingType.None && (
          <div className="text-sm">
            {tileData.terrain === TerrainType.Water || tileData.terrain === TerrainType.Mountain ? (
              <span className="text-game-accent">Cannot build here</span>
            ) : (
              <span className="text-green-400">Can build</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
