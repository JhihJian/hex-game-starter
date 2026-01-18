/**
 * 六边形地图渲染器
 */

import { Container, Graphics } from "pixi.js";
import {
  Grid,
  type IGameState,
  type ITileData,
  type Tile,
  pointToTile,
  tileToPoint,
  TerrainType,
  BuildingType,
} from "@hex-game/shared";

// 地形颜色
const TERRAIN_COLORS: Record<TerrainType, number> = {
  [TerrainType.Grass]: 0x7ec850,
  [TerrainType.Forest]: 0x3d8b40,
  [TerrainType.Mountain]: 0x8b7355,
  [TerrainType.Water]: 0x4a90d9,
  [TerrainType.Desert]: 0xd4a84b,
  [TerrainType.Snow]: 0xe8e8e8,
};

// 建筑颜色
const BUILDING_COLORS: Record<BuildingType, number> = {
  [BuildingType.None]: 0x000000,
  [BuildingType.Farm]: 0xf4d03f,
  [BuildingType.LumberMill]: 0x8b4513,
  [BuildingType.Mine]: 0x6c757d,
  [BuildingType.Warehouse]: 0xcd853f,
  [BuildingType.House]: 0xe74c3c,
};

export class HexRenderer extends Container {
  private tileGraphics = new Map<Tile, Graphics>();
  private selectedTile: Tile | null = null;
  private selectionGraphics: Graphics;
  private visibleTiles = new Set<Tile>();
  private enableCulling = true;

  constructor(
    private grid: Grid,
    private state: IGameState
  ) {
    super();
    this.selectionGraphics = new Graphics();
    this.addChild(this.selectionGraphics);
  }

  init(): void {
    this.grid.forEach((point: { x: number; y: number }) => {
      const tile = pointToTile(point);
      const tileData = this.state.tiles.get(tile);
      if (tileData) {
        this.createTileGraphics(tile, tileData);
      }
    });
  }

  private createTileGraphics(tile: Tile, data: ITileData): void {
    const graphics = new Graphics();
    const point = tileToPoint(tile);
    const pos = this.grid.gridToPosition(point);

    this.drawHexagon(graphics, data);
    graphics.position.set(pos.x, pos.y);

    this.addChild(graphics);
    this.tileGraphics.set(tile, graphics);
  }

  private drawHexagon(graphics: Graphics, data: ITileData): void {
    graphics.clear();

    const size = this.grid.size;
    const corners = this.getHexCorners(size);

    // 绘制地形
    graphics.beginFill(TERRAIN_COLORS[data.terrain], 0.9);
    graphics.lineStyle(1, 0x000000, 0.3);
    graphics.moveTo(corners[0].x, corners[0].y);
    for (let i = 1; i < 6; i++) {
      graphics.lineTo(corners[i].x, corners[i].y);
    }
    graphics.closePath();
    graphics.endFill();

    // 绘制建筑
    if (data.building !== BuildingType.None) {
      const buildingSize = size * 0.5;
      graphics.beginFill(BUILDING_COLORS[data.building], 0.9);
      graphics.lineStyle(2, 0x000000, 0.5);
      graphics.drawCircle(0, 0, buildingSize);
      graphics.endFill();
    }
  }

  private getHexCorners(size: number): { x: number; y: number }[] {
    const corners: { x: number; y: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      corners.push({
        x: size * Math.cos(angle),
        y: size * Math.sin(angle),
      });
    }
    return corners;
  }

  public updateTile(tile: Tile): void {
    const graphics = this.tileGraphics.get(tile);
    const data = this.state.tiles.get(tile);
    if (graphics && data) {
      this.drawHexagon(graphics, data);
    }
  }

  public updateAllTiles(): void {
    this.state.tiles.forEach((_data, tile) => {
      this.updateTile(tile);
    });
  }

  /**
   * 更新可见区域内的瓦片
   * @param viewRect 可见区域矩形（世界坐标）
   */
  public updateVisibleTiles(viewRect: { x: number; y: number; width: number; height: number }): void {
    if (!this.enableCulling) return;

    const newVisibleTiles = new Set<Tile>();
    const margin = this.grid.size * 2; // 添加边距以避免边缘闪烁

    // 遍历所有瓦片，检查是否在可见区域内
    this.grid.forEach((point: { x: number; y: number }) => {
      const tile = pointToTile(point);
      const pos = this.grid.gridToPosition(point);

      // 检查瓦片是否在可见区域内（带边距）
      if (
        pos.x + margin >= viewRect.x &&
        pos.x - margin <= viewRect.x + viewRect.width &&
        pos.y + margin >= viewRect.y &&
        pos.y - margin <= viewRect.y + viewRect.height
      ) {
        newVisibleTiles.add(tile);
      }
    });

    // 隐藏不再可见的瓦片
    this.visibleTiles.forEach((tile) => {
      if (!newVisibleTiles.has(tile)) {
        const graphics = this.tileGraphics.get(tile);
        if (graphics) {
          graphics.visible = false;
        }
      }
    });

    // 显示新可见的瓦片
    newVisibleTiles.forEach((tile) => {
      const graphics = this.tileGraphics.get(tile);
      if (graphics) {
        graphics.visible = true;
      }
    });

    this.visibleTiles = newVisibleTiles;
  }

  /**
   * 启用或禁用视野裁剪
   */
  public setCullingEnabled(enabled: boolean): void {
    this.enableCulling = enabled;
    if (!enabled) {
      // 禁用裁剪时，显示所有瓦片
      this.tileGraphics.forEach((graphics) => {
        graphics.visible = true;
      });
    }
  }

  public setSelectedTile(tile: Tile | null): void {
    this.selectedTile = tile;
    this.drawSelection();
  }

  private drawSelection(): void {
    this.selectionGraphics.clear();

    if (this.selectedTile === null) return;

    const point = tileToPoint(this.selectedTile);
    const pos = this.grid.gridToPosition(point);
    const size = this.grid.size;
    const corners = this.getHexCorners(size * 1.05);

    this.selectionGraphics.lineStyle(3, 0xffffff, 1);
    this.selectionGraphics.moveTo(pos.x + corners[0].x, pos.y + corners[0].y);
    for (let i = 1; i < 6; i++) {
      this.selectionGraphics.lineTo(pos.x + corners[i].x, pos.y + corners[i].y);
    }
    this.selectionGraphics.closePath();

    // 确保选择框在最上层
    this.setChildIndex(this.selectionGraphics, this.children.length - 1);
  }

  override destroy(): void {
    this.tileGraphics.forEach((g) => g.destroy());
    this.tileGraphics.clear();
    super.destroy({ children: true });
  }
}
