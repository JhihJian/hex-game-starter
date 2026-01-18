/**
 * 存储管理器
 * 负责游戏状态的保存和加载
 */

import type { IGameState, ITileData, Tile } from "@hex-game/shared";

export class StorageManager {
  private static readonly STORAGE_KEY = "hex-game-state";

  /**
   * 保存游戏状态
   */
  public static saveState(state: IGameState): boolean {
    try {
      // 将Map转换为可序列化的格式
      const serializable = {
        ...state,
        tiles: Array.from(state.tiles.entries()).map(([tile, data]) => ({
          tile,
          data,
        })),
      };

      const json = JSON.stringify(serializable);
      localStorage.setItem(this.STORAGE_KEY, json);
      console.log("💾 Game state saved");
      return true;
    } catch (error) {
      console.error("❌ Failed to save game state:", error);
      return false;
    }
  }

  /**
   * 加载游戏状态
   */
  public static loadState(): IGameState | null {
    try {
      const json = localStorage.getItem(this.STORAGE_KEY);
      if (!json) return null;

      const data = JSON.parse(json);

      // 将数组转换回Map
      const tiles = new Map<Tile, ITileData>(
        data.tiles.map((item: { tile: Tile; data: ITileData }) => [item.tile, item.data])
      );

      const state: IGameState = {
        ...data,
        tiles,
      };

      console.log("📂 Game state loaded");
      return state;
    } catch (error) {
      console.error("❌ Failed to load game state:", error);
      return null;
    }
  }

  /**
   * 清除保存的游戏状态
   */
  public static clearState(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    console.log("🗑️ Game state cleared");
  }

  /**
   * 检查是否有保存的游戏状态
   */
  public static hasSavedState(): boolean {
    return localStorage.getItem(this.STORAGE_KEY) !== null;
  }
}
