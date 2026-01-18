/**
 * 2D 向量类
 */

export interface IHaveXY {
  x: number;
  y: number;
}

export class Vector2 implements IHaveXY {
  constructor(
    public x: number,
    public y: number
  ) {}

  static zero(): Vector2 {
    return new Vector2(0, 0);
  }

  static one(): Vector2 {
    return new Vector2(1, 1);
  }

  static from(p: IHaveXY): Vector2 {
    return new Vector2(p.x, p.y);
  }

  clone(): Vector2 {
    return new Vector2(this.x, this.y);
  }

  set(x: number, y: number): this {
    this.x = x;
    this.y = y;
    return this;
  }

  copy(v: IHaveXY): this {
    this.x = v.x;
    this.y = v.y;
    return this;
  }

  add(val: IHaveXY): Vector2 {
    return new Vector2(this.x + val.x, this.y + val.y);
  }

  addSelf(val: IHaveXY): this {
    this.x += val.x;
    this.y += val.y;
    return this;
  }

  subtract(val: IHaveXY): Vector2 {
    return new Vector2(this.x - val.x, this.y - val.y);
  }

  subtractSelf(val: IHaveXY): this {
    this.x -= val.x;
    this.y -= val.y;
    return this;
  }

  multiply(scalar: number): Vector2 {
    return new Vector2(this.x * scalar, this.y * scalar);
  }

  multiplySelf(scalar: number): this {
    this.x *= scalar;
    this.y *= scalar;
    return this;
  }

  divide(scalar: number): Vector2 {
    return new Vector2(this.x / scalar, this.y / scalar);
  }

  divideSelf(scalar: number): this {
    this.x /= scalar;
    this.y /= scalar;
    return this;
  }

  dot(other: IHaveXY): number {
    return this.x * other.x + this.y * other.y;
  }

  cross(other: IHaveXY): number {
    return this.x * other.y - other.x * this.y;
  }

  hadamard(other: IHaveXY): Vector2 {
    return new Vector2(this.x * other.x, this.y * other.y);
  }

  hadamardSelf(other: IHaveXY): this {
    this.x *= other.x;
    this.y *= other.y;
    return this;
  }

  length(): number {
    return Math.sqrt(this.lengthSqr());
  }

  lengthSqr(): number {
    return this.x ** 2 + this.y ** 2;
  }

  normalize(): Vector2 {
    const len = this.length();
    if (len === 0) return new Vector2(0, 0);
    return new Vector2(this.x / len, this.y / len);
  }

  normalizeSelf(): this {
    const len = this.length();
    if (len > 0) {
      this.x /= len;
      this.y /= len;
    }
    return this;
  }

  rotateByRadians(radians: number): Vector2 {
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    return new Vector2(this.x * cos - this.y * sin, this.x * sin + this.y * cos);
  }

  rotateByDegrees(degrees: number): Vector2 {
    return this.rotateByRadians((degrees * Math.PI) / 180);
  }

  distanceTo(other: IHaveXY): number {
    return this.subtract(other).length();
  }

  distanceToSqr(other: IHaveXY): number {
    return this.subtract(other).lengthSqr();
  }

  angle(): number {
    return Math.atan2(this.y, this.x);
  }

  angleTo(other: IHaveXY): number {
    return Math.atan2(other.y - this.y, other.x - this.x);
  }

  equals(other: IHaveXY): boolean {
    return this.x === other.x && this.y === other.y;
  }

  toString(): string {
    return `Vector2(${this.x}, ${this.y})`;
  }
}

/** 线性插值 */
export function lerpVector2(p1: IHaveXY, p2: IHaveXY, amount: number, result?: IHaveXY): IHaveXY {
  const x = p1.x + (p2.x - p1.x) * amount;
  const y = p1.y + (p2.y - p1.y) * amount;
  if (result) {
    result.x = x;
    result.y = y;
    return result;
  }
  return { x, y };
}

/** 便捷创建 Vector2 */
export function v2(p: IHaveXY): Vector2 {
  return new Vector2(p.x, p.y);
}
