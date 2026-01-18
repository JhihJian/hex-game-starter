/**
 * 游戏主布局
 */

import type { IGameState, BuildingType } from "@hex-game/shared";
import { ResourcePanel } from "../panels/ResourcePanel";
import { TileInfoPanel } from "../panels/TileInfoPanel";
import { BuildingPanel } from "../panels/BuildingPanel";
import { BuildingManagementPanel } from "../panels/BuildingManagementPanel";

interface GameLayoutProps {
  gameState: IGameState | null;
  selectedTile: number | null;
  onBuild: (building: BuildingType) => void;
  onUpgrade: () => void;
  onDemolish: () => void;
}

export function GameLayout({ gameState, selectedTile, onBuild, onUpgrade, onDemolish }: GameLayoutProps) {
  if (!gameState) {
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  const selectedTileData = selectedTile !== null ? gameState.tiles.get(selectedTile) : null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* 顶部资源面板 */}
      <div className="absolute top-4 left-4 pointer-events-auto">
        <ResourcePanel resources={gameState.resources} tick={gameState.tick} />
      </div>

      {/* 右侧信息面板 */}
      {selectedTileData && (
        <div className="absolute top-4 right-4 pointer-events-auto">
          <TileInfoPanel tileData={selectedTileData} />
        </div>
      )}

      {/* 底部面板 - 根据是否有建筑显示不同面板 */}
      {selectedTileData && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-auto">
          {/* 建造面板 - 没有建筑时显示 */}
          <BuildingPanel
            tileData={selectedTileData}
            resources={gameState.resources}
            onBuild={onBuild}
          />

          {/* 建筑管理面板 - 有建筑时显示 */}
          <BuildingManagementPanel
            tileData={selectedTileData}
            resources={gameState.resources}
            onUpgrade={onUpgrade}
            onDemolish={onDemolish}
          />
        </div>
      )}

      {/* 左下角提示 */}
      <div className="absolute bottom-4 left-4 text-white/50 text-sm">
        <p>Click to select tile</p>
        <p>Drag to pan, Scroll to zoom</p>
      </div>
    </div>
  );
}
