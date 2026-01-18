/**
 * 六边形坐标系统
 * 基于 Red Blob Games 的六边形网格算法
 * @see https://www.redblobgames.com/grids/hexagons/
 */

export interface IPoint {
  x: number;
  y: number;
}

export class Point implements IPoint {
  constructor(
    public x: number,
    public y: number
  ) {}
}

/**
 * 六边形立方坐标 (Cube Coordinates)
 * 使用 q + r + s = 0 约束
 */
export interface IHex {
  q: number;
  r: number;
  s: number;
}

export class Hex implements IHex {
  static directions: Hex[] = [
    new Hex(1, 0, -1),
    new Hex(1, -1, 0),
    new Hex(0, -1, 1),
    new Hex(-1, 0, 1),
    new Hex(-1, 1, 0),
    new Hex(0, 1, -1),
  ];

  static diagonals: Hex[] = [
    new Hex(2, -1, -1),
    new Hex(1, -2, 1),
    new Hex(-1, -1, 2),
    new Hex(-2, 1, 1),
    new Hex(-1, 2, -1),
    new Hex(1, 1, -2),
  ];

  constructor(
    public q: number,
    public r: number,
    public s: number
  ) {
    if (Math.round(q + r + s) !== 0) {
      throw new Error("q + r + s must be 0");
    }
  }

  static direction(direction: number): Hex {
    return Hex.directions[direction];
  }

  set(q: number, r: number, s: number): this {
    this.q = q;
    this.r = r;
    this.s = s;
    return this;
  }

  add(b: IHex, result?: Hex): Hex {
    const res = result ?? new Hex(0, 0, 0);
    res.q = this.q + b.q;
    res.r = this.r + b.r;
    res.s = this.s + b.s;
    return res;
  }

  subtract(b: IHex): Hex {
    return new Hex(this.q - b.q, this.r - b.r, this.s - b.s);
  }

  subtractSelf(b: IHex): this {
    this.q -= b.q;
    this.r -= b.r;
    this.s -= b.s;
    return this;
  }

  scale(k: number): Hex {
    return new Hex(this.q * k, this.r * k, this.s * k);
  }

  rotateLeft(): Hex {
    return new Hex(-this.s, -this.q, -this.r);
  }

  rotateRight(): Hex {
    return new Hex(-this.r, -this.s, -this.q);
  }

  neighbor(direction: number, result?: Hex): Hex {
    const res = result ?? new Hex(0, 0, 0);
    this.add(Hex.direction(direction), res);
    return res;
  }

  diagonalNeighbor(direction: number): Hex {
    return this.add(Hex.diagonals[direction]);
  }

  /** 六边形到原点的距离 */
  len(): number {
    return (Math.abs(this.q) + Math.abs(this.r) + Math.abs(this.s)) / 2;
  }

  /** 两个六边形之间的距离 */
  distance(b: IHex): number {
    return this.subtract(b).len();
  }

  distanceSelf(b: IHex): number {
    return this.subtract(b).len();
  }

  /** 四舍五入到最近的六边形 */
  round(): Hex {
    let qi = Math.round(this.q);
    let ri = Math.round(this.r);
    let si = Math.round(this.s);

    const q_diff = Math.abs(qi - this.q);
    const r_diff = Math.abs(ri - this.r);
    const s_diff = Math.abs(si - this.s);

    if (q_diff > r_diff && q_diff > s_diff) {
      qi = -ri - si;
    } else if (r_diff > s_diff) {
      ri = -qi - si;
    } else {
      si = -qi - ri;
    }

    return new Hex(qi, ri, si);
  }

  /** 线性插值 */
  lerp(b: IHex, t: number): Hex {
    return new Hex(
      this.q * (1.0 - t) + b.q * t,
      this.r * (1.0 - t) + b.r * t,
      this.s * (1.0 - t) + b.s * t
    );
  }

  /** 获取指定距离内的所有六边形 */
  range(distance: number): Hex[] {
    const result: Hex[] = [];
    for (let q = -distance; q <= distance; ++q) {
      for (let r = Math.max(-distance, -q - distance); r <= Math.min(distance, -q + distance); ++r) {
        const s = -q - r;
        result.push(this.add(new Hex(q, r, s)));
      }
    }
    return result;
  }

  /** 遍历指定距离内的所有六边形 */
  forEachInRange(distance: number, func: (hex: Hex) => void, temp?: Hex): void {
    for (let q = -distance; q <= distance; ++q) {
      for (let r = Math.max(-distance, -q - distance); r <= Math.min(distance, -q + distance); ++r) {
        const s = -q - r;
        const hex = temp ?? new Hex(0, 0, 0);
        hex.q = q;
        hex.r = r;
        hex.s = s;
        this.add(hex, hex);
        func(hex);
      }
    }
  }

  /** 绘制两点之间的直线 */
  linedraw(b: IHex): Hex[] {
    const N = this.distance(b);
    const a_nudge = new Hex(this.q + 1e-6, this.r + 1e-6, this.s - 2e-6);
    const b_nudge = new Hex(b.q + 1e-6, b.r + 1e-6, b.s - 2e-6);
    const results: Hex[] = [];
    const step = 1.0 / Math.max(N, 1);
    for (let i = 0; i <= N; i++) {
      results.push(a_nudge.lerp(b_nudge, step * i).round());
    }
    return results;
  }

  equals(other: IHex): boolean {
    return this.q === other.q && this.r === other.r && this.s === other.s;
  }

  toString(): string {
    return `Hex(${this.q}, ${this.r}, ${this.s})`;
  }
}

/**
 * 偏移坐标系 (Offset Coordinates)
 * 用于与网格坐标转换
 */
export class OffsetCoord {
  static EVEN = 1;
  static ODD = -1;

  constructor(
    public col: number,
    public row: number
  ) {}

  static qoffsetFromCube(offset: number, h: IHex): OffsetCoord {
    const col = h.q;
    const row = h.r + (h.q + offset * (h.q & 1)) / 2;
    if (offset !== OffsetCoord.EVEN && offset !== OffsetCoord.ODD) {
      throw new Error("offset must be EVEN (+1) or ODD (-1)");
    }
    return new OffsetCoord(col, row);
  }

  static qoffsetToCube(offset: number, h: OffsetCoord): Hex {
    const q = h.col;
    const r = h.row - (h.col + offset * (h.col & 1)) / 2;
    const s = -q - r;
    if (offset !== OffsetCoord.EVEN && offset !== OffsetCoord.ODD) {
      throw new Error("offset must be EVEN (+1) or ODD (-1)");
    }
    return new Hex(q, r, s);
  }

  static roffsetFromCube(offset: number, h: IHex, result?: OffsetCoord): OffsetCoord {
    const col = h.q + (h.r + offset * (h.r & 1)) / 2;
    const row = h.r;
    if (offset !== OffsetCoord.EVEN && offset !== OffsetCoord.ODD) {
      throw new Error("offset must be EVEN (+1) or ODD (-1)");
    }
    const res = result ?? new OffsetCoord(0, 0);
    res.col = col;
    res.row = row;
    return res;
  }

  static roffsetToCube(offset: number, h: OffsetCoord, result?: Hex): Hex {
    const q = h.col - (h.row + offset * (h.row & 1)) / 2;
    const r = h.row;
    const s = -q - r;
    if (offset !== OffsetCoord.EVEN && offset !== OffsetCoord.ODD) {
      throw new Error("offset must be EVEN (+1) or ODD (-1)");
    }
    const res = result ?? new Hex(0, 0, 0);
    res.q = q;
    res.r = r;
    res.s = s;
    return res;
  }
}

/**
 * 六边形方向 (Orientation)
 * 定义六边形的渲染方向
 */
export class Orientation {
  constructor(
    public f0: number,
    public f1: number,
    public f2: number,
    public f3: number,
    public b0: number,
    public b1: number,
    public b2: number,
    public b3: number,
    public start_angle: number
  ) {}
}

/**
 * 布局配置 (Layout)
 * 定义六边形的大小、方向和原点
 */
export class Layout {
  /** 尖顶六边形 */
  static pointy = new Orientation(
    Math.sqrt(3.0),
    Math.sqrt(3.0) / 2.0,
    0.0,
    3.0 / 2.0,
    Math.sqrt(3.0) / 3.0,
    -1.0 / 3.0,
    0.0,
    2.0 / 3.0,
    0.5
  );

  /** 平顶六边形 */
  static flat = new Orientation(
    3.0 / 2.0,
    0.0,
    Math.sqrt(3.0) / 2.0,
    Math.sqrt(3.0),
    2.0 / 3.0,
    0.0,
    -1.0 / 3.0,
    Math.sqrt(3.0) / 3.0,
    0.0
  );

  constructor(
    public orientation: Orientation,
    public size: IPoint,
    public origin: IPoint
  ) {}

  /** 六边形坐标转像素坐标 */
  hexToPixel(h: IHex): Point {
    const M = this.orientation;
    const x = (M.f0 * h.q + M.f1 * h.r) * this.size.x;
    const y = (M.f2 * h.q + M.f3 * h.r) * this.size.y;
    return new Point(x + this.origin.x, y + this.origin.y);
  }

  /** 像素坐标转六边形坐标 */
  pixelToHex(p: IPoint): Hex {
    const M = this.orientation;
    const pt = new Point((p.x - this.origin.x) / this.size.x, (p.y - this.origin.y) / this.size.y);
    const q = M.b0 * pt.x + M.b1 * pt.y;
    const r = M.b2 * pt.x + M.b3 * pt.y;
    return new Hex(q, r, -q - r);
  }

  /** 获取六边形角落偏移 */
  hexCornerOffset(corner: number): Point {
    const M = this.orientation;
    const angle = (2.0 * Math.PI * (M.start_angle - corner)) / 6.0;
    return new Point(this.size.x * Math.cos(angle), this.size.y * Math.sin(angle));
  }

  /** 获取六边形的所有角落坐标 */
  polygonCorners(h: IHex): Point[] {
    const corners: Point[] = [];
    const center = this.hexToPixel(h);
    for (let i = 0; i < 6; i++) {
      const offset = this.hexCornerOffset(i);
      corners.push(new Point(center.x + offset.x, center.y + offset.y));
    }
    return corners;
  }
}
