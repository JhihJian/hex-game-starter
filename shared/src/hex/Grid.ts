/**
 * 六边形网格系统
 * 管理六边形网格的创建、遍历和坐标转换
 */

import { Hex, type IHex, type IPoint, Layout, OffsetCoord, Point } from "./Hex";

/** Tile 类型：使用位操作存储坐标 (x << 16 | y) */
export type Tile = number;

export function pointToTile(point: IPoint): Tile {
  return (point.x << 16) + point.y;
}

export function tileToPoint(tile: Tile): IPoint {
  return { x: (tile >> 16) & 0xffff, y: tile & 0xffff };
}

/**
 * 六边形网格
 */
export class Grid {
  readonly layout: Layout;
  readonly maxX: number;
  readonly maxY: number;
  readonly size: number;

  // 静态缓存对象，避免频繁创建
  private static _oc1 = new OffsetCoord(0, 0);
  private static _oc2 = new OffsetCoord(0, 0);
  private static _hex1 = new Hex(0, 0, 0);
  private static _hex2 = new Hex(0, 0, 0);

  // 距离缓存
  private _distanceCache = new Map<number, number>();

  constructor(maxX: number, maxY: number, size: number) {
    this.layout = new Layout(Layout.pointy, { x: size, y: size }, { x: 0, y: 0 });
    this.maxX = maxX;
    this.maxY = maxY;
    this.size = size;
  }

  /** 获取网格中心点 */
  center(): IPoint {
    return {
      x: Math.floor(this.maxX / 2),
      y: Math.floor(this.maxY / 2),
    };
  }

  /** 遍历所有网格点 */
  forEach(cb: (grid: IPoint) => void): void {
    for (let x = 0; x < this.maxX; x++) {
      for (let y = 0; y < this.maxY; y++) {
        cb({ x, y });
      }
    }
  }

  /** 获取网格最大像素位置 */
  maxPosition(): IPoint {
    return this.gridToPosition(new Point(this.maxX - 1, this.maxY - 1));
  }

  /** 像素坐标转网格坐标 */
  positionToGrid(position: IPoint): IPoint {
    const o = OffsetCoord.roffsetFromCube(OffsetCoord.ODD, this.layout.pixelToHex(position).round());
    return { x: o.col, y: o.row };
  }

  /** 检查网格点是否在边缘 */
  isEdge(grid: IPoint, edgeSize: number): boolean {
    return (
      grid.x < edgeSize ||
      grid.y < edgeSize ||
      grid.x > this.maxX - edgeSize - 1 ||
      grid.y > this.maxY - edgeSize - 1
    );
  }

  /** 检查网格点是否有效 */
  isValid(g: IPoint): boolean {
    return g.x >= 0 && g.x < this.maxX && g.y >= 0 && g.y < this.maxY;
  }

  /** 网格坐标转像素坐标 */
  gridToPosition(grid: IPoint): IPoint {
    return this.layout.hexToPixel(this.gridToHex(grid));
  }

  /** Tile 转像素坐标 */
  xyToPosition(xy: Tile): IPoint {
    this.gridToHex(tileToPoint(xy), Grid._hex1);
    return this.layout.hexToPixel(Grid._hex1);
  }

  /** 获取相邻的网格点 */
  getNeighbors(grid: IPoint): IPoint[] {
    const result: IPoint[] = [];
    for (let i = 0; i < 6; i++) {
      this.gridToHex(grid, Grid._hex1);
      Grid._hex1.neighbor(i, Grid._hex1);
      const g = this.hexToGrid(Grid._hex1);
      if (this.isValid(g)) {
        result.push(g);
      }
    }
    return result;
  }

  /** 获取指定范围内的网格点 */
  getRange(grid: IPoint, distance: number): IPoint[] {
    const result: IPoint[] = [];
    this.gridToHex(grid).forEachInRange(
      distance,
      (h: Hex) => {
        const g = this.hexToGrid(h);
        if (this.isValid(g)) {
          result.push(g);
        }
      },
      Grid._hex1
    );
    return result;
  }

  /** 计算两个 Tile 之间的距离 */
  distanceTile(xy1: Tile, xy2: Tile): number {
    return this.distance((xy1 >> 16) & 0xffff, xy1 & 0xffff, (xy2 >> 16) & 0xffff, xy2 & 0xffff);
  }

  /** 计算两个网格点之间的距离 (带缓存) */
  distance(x1: number, y1: number, x2: number, y2: number): number {
    const key1 = y1 * this.maxX + x1;
    const key2 = y2 * this.maxX + x2;
    const key = (Math.max(key1, key2) << 16) | Math.min(key1, key2);
    const cached = this._distanceCache.get(key);

    if (cached !== undefined) {
      return cached;
    }

    const hex1 = Grid._hex1;
    const oc1 = Grid._oc1;
    oc1.col = x1;
    oc1.row = y1;
    OffsetCoord.roffsetToCube(OffsetCoord.ODD, oc1, hex1);

    const hex2 = Grid._hex2;
    const oc2 = Grid._oc2;
    oc2.col = x2;
    oc2.row = y2;
    OffsetCoord.roffsetToCube(OffsetCoord.ODD, oc2, hex2);

    const distance = hex1.distanceSelf(hex2);

    this._distanceCache.set(key, distance);
    return distance;
  }

  /** 网格坐标转六边形坐标 */
  gridToHex(grid: IPoint, result?: Hex): Hex {
    Grid._oc1.col = grid.x;
    Grid._oc1.row = grid.y;
    return OffsetCoord.roffsetToCube(OffsetCoord.ODD, Grid._oc1, result);
  }

  /** 六边形坐标转网格坐标 */
  hexToGrid(hex: IHex): IPoint {
    OffsetCoord.roffsetFromCube(OffsetCoord.ODD, hex, Grid._oc1);
    return { x: Grid._oc1.col, y: Grid._oc1.row };
  }

  /** 六边形坐标转像素坐标 */
  hexToPosition(hex: IHex): IPoint {
    return this.layout.hexToPixel(hex);
  }

  /** 清除距离缓存 */
  clearDistanceCache(): void {
    this._distanceCache.clear();
  }
}
