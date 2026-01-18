/**
 * 相机控制类
 * 处理视口的平移、缩放和用户输入
 */

import {
  Container,
  Rectangle,
  type Application,
  type FederatedPointerEvent,
  type IDestroyOptions,
  type IPointData,
} from "pixi.js";
import { clamp, lerp, lerpVector2, v2 } from "@hex-game/shared";

const DEAD_ZONE_SQR = 25;
const SCROLL_SENSITIVITY = 1.0;

export enum WheelMode {
  Zoom = 0,
  VerticalScroll = 1,
  HorizontalScroll = 2,
}

export class Camera extends Container {
  private pressedPointers: Map<
    number,
    { x: number; y: number; dx: number; dy: number; moved: boolean }
  > = new Map();

  private _worldWidth = 0;
  private _worldHeight = 0;
  private _margin = 0;

  private minZoom = 0.1;
  private maxZoom = Number.POSITIVE_INFINITY;
  private targetZoom: number | null = null;
  private targetOrigin: IPointData | null = null;
  private cursorPos: IPointData | null = null;

  public wheelMode = WheelMode.Zoom;

  constructor(private app: Application) {
    super();
    this.eventMode = "static";
    this.interactiveChildren = false;

    this.on("pointerdown", this.onPointerDown.bind(this));
    this.on("pointermove", this.onPointerMove.bind(this));
    this.on("pointerup", this.onPointerUp.bind(this));
    this.on("pointercancel", this.onPointerOut.bind(this));
    this.on("pointerout", this.onPointerOut.bind(this));
    this.on("pointerleave", this.onPointerOut.bind(this));
  }

  private onPointerDown(e: FederatedPointerEvent): void {
    this.pressedPointers.set(e.pointerId, { x: e.x, y: e.y, dx: 0, dy: 0, moved: false });
  }

  private onPointerOut(e: FederatedPointerEvent): void {
    this.pressedPointers.delete(e.pointerId);
  }

  private onPointerUp(e: FederatedPointerEvent): void {
    const p = this.pressedPointers.get(e.pointerId);
    this.pressedPointers.delete(e.pointerId);
    if (p && !p.moved) {
      this.emit("clicked", e);
    }
  }

  private onPointerMove(e: FederatedPointerEvent): void {
    const active = this.pressedPointers.get(e.pointerId);
    if (!active) return;

    const lengthSqr = (active.x - e.x) ** 2 + (active.y - e.y) ** 2;
    if (active.moved || lengthSqr > DEAD_ZONE_SQR) {
      active.moved = true;
    }

    const pressedPointerCount = this.pressedPointers.size;

    if (pressedPointerCount === 1) {
      if (active.moved) {
        this.targetOrigin = null;
        this.moveOrigin({
          x: this.pivot.x + (active.x - e.x) / this.zoom,
          y: this.pivot.y + (active.y - e.y) / this.zoom,
        });
      }
    } else if (pressedPointerCount >= 2) {
      // 双指缩放
      const touches = Array.from(this.pressedPointers.entries());
      const touch1 = touches[0][1];
      const touch2 = touches[1][1];

      const x = touch1.x - touch2.x;
      const y = touch1.y - touch2.y;
      const dx = touch1.dx - touch2.dx;
      const dy = touch1.dy - touch2.dy;

      if (Math.abs(x) > Math.abs(y) && x !== 0) {
        this.zoom = ((x + dx) / x) * this.zoom;
      } else if (y !== 0) {
        this.zoom = ((y + dy) / y) * this.zoom;
      }
    }

    if (active.moved) {
      active.dx = e.x - active.x;
      active.dy = e.y - active.y;
      active.x = e.x;
      active.y = e.y;
    }
  }

  /** 屏幕坐标转世界坐标 */
  public screenToWorld(pos: IPointData): IPointData {
    return {
      x: this.pivot.x + pos.x / this.scale.x,
      y: this.pivot.y + pos.y / this.scale.y,
    };
  }

  /** 世界坐标转屏幕坐标 */
  public worldToScreen(pos: IPointData): IPointData {
    return {
      x: this.scale.x * (pos.x - this.pivot.x),
      y: this.scale.y * (pos.y - this.pivot.y),
    };
  }

  public get screenWidth(): number {
    return this.app.screen.width;
  }

  public get screenHeight(): number {
    return this.app.screen.height;
  }

  /** 设置世界大小 */
  public setWorldSize(width: number, height: number, margin = 0): void {
    this._worldWidth = width;
    this._worldHeight = height;
    this._margin = margin;
  }

  /** 设置缩放范围 */
  public setZoomRange(min: number, max: number): void {
    console.assert(max >= min);
    this.minZoom = min;
    this.maxZoom = max;
    this.wheelMode = WheelMode.Zoom;
  }

  public getZoomRange(): [number, number] {
    return [this.minZoom, this.maxZoom];
  }

  public get zoom(): number {
    return this.scale.x;
  }

  public set zoom(value: number) {
    const clamped = clamp(value, this.minZoom, this.maxZoom);
    const oldCenter = this.center;
    this.scale.set(clamped, clamped);
    this.center = oldCenter;
  }

  private moveOrigin(point: IPointData): void {
    const clamped = this.clampOrigin(point);
    this.pivot.set(clamped.x, clamped.y);
    this.recalculateHitArea();
    this.emit("moved", clamped);
  }

  private update = (): void => {
    if (this.targetZoom) {
      const posBefore = this.screenToWorld(this.cursorPos!);
      const newZoom = lerp(this.zoom, this.targetZoom, Math.min(0.01 * this.app.ticker.deltaMS, 1 / 3));
      this.scale.set(newZoom, newZoom);
      const posAfter = this.screenToWorld(this.cursorPos!);
      const newPivot = v2(posBefore).subtractSelf(posAfter).addSelf(this.pivot);
      this.moveOrigin(newPivot);
      if (Math.abs(this.targetZoom - this.zoom) < 0.001) {
        this.targetZoom = null;
        this.cursorPos = null;
        this.recalculateHitArea();
        this.emit("zoomed", this.zoom);
      }
    }

    if (this.targetOrigin) {
      const target = lerpVector2(
        this.pivot,
        this.targetOrigin,
        Math.min(0.01 * this.app.ticker.deltaMS, 1 / 3)
      );
      this.moveOrigin(target);
      if ((this.targetOrigin.x - target.x) ** 2 + (this.targetOrigin.y - target.y) ** 2 < 0.1 ** 2) {
        this.targetOrigin = null;
      }
    }
  };

  private onMouseWheel = (e: WheelEvent): void => {
    e.preventDefault();

    switch (this.wheelMode) {
      case WheelMode.Zoom: {
        this.cursorPos = { x: e.clientX, y: e.clientY };
        this.targetZoom = clamp(
          this.zoom - e.deltaY * 0.001 * SCROLL_SENSITIVITY * this.zoom,
          this.minZoom,
          this.maxZoom
        );
        break;
      }
      case WheelMode.HorizontalScroll: {
        this.targetOrigin = v2(this.pivot).addSelf({ x: e.deltaY * 2 * SCROLL_SENSITIVITY, y: 0 });
        break;
      }
      case WheelMode.VerticalScroll: {
        this.targetOrigin = v2(this.pivot).addSelf({ x: 0, y: e.deltaY * 2 * SCROLL_SENSITIVITY });
        break;
      }
    }
  };

  public get center(): IPointData {
    return this.originToCenter(this.pivot);
  }

  public set center(point: IPointData) {
    this.targetOrigin = null;
    this.moveOrigin(this.centerToOrigin(point));
  }

  public clampCenter(point: IPointData, result?: IPointData): IPointData {
    return this.originToCenter(this.clampOrigin(this.centerToOrigin(point, result), result), result);
  }

  public centerToOrigin(point: IPointData, result?: IPointData): IPointData {
    const x = point.x - this.screenWidth / this.scale.x / 2;
    const y = point.y - this.screenHeight / this.scale.y / 2;
    if (result) {
      result.x = x;
      result.y = y;
      return result;
    }
    return { x, y };
  }

  public originToCenter(point: IPointData, result?: IPointData): IPointData {
    const x = point.x + this.screenWidth / this.scale.x / 2;
    const y = point.y + this.screenHeight / this.scale.y / 2;
    if (result) {
      result.x = x;
      result.y = y;
      return result;
    }
    return { x, y };
  }

  public clampOrigin(point: IPointData, result?: IPointData): IPointData {
    const minX = -this._margin;
    const maxX = this._worldWidth + this._margin - this.screenWidth / this.scale.x;
    const minY = -this._margin;
    const maxY = this._worldHeight + this._margin - this.screenHeight / this.scale.y;
    const x = maxX < 0 ? (minX + maxX) / 2 : clamp(point.x, minX, maxX);
    const y = maxY < 0 ? (minY + maxY) / 2 : clamp(point.y, minY, maxY);
    if (result) {
      result.x = x;
      result.y = y;
      return result;
    }
    return { x, y };
  }

  public onResize(_width: number, _height: number): void {
    this.recalculateHitArea();
  }

  private recalculateHitArea(): void {
    const topLeft = this.screenToWorld({ x: 0, y: 0 });
    this.hitArea = new Rectangle(
      topLeft.x,
      topLeft.y,
      this.screenWidth / this.scale.x,
      this.screenHeight / this.scale.y
    );
  }

  public visibleWorldRect(): Rectangle {
    return this.hitArea as Rectangle;
  }

  private disableContextMenu = (e: Event): void => {
    e.preventDefault();
  };

  public onEnable(): void {
    this.app.renderer.events.domElement.addEventListener("contextmenu", this.disableContextMenu);
    this.app.renderer.events.domElement.addEventListener("wheel", this.onMouseWheel);
    this.app.ticker.add(this.update);
  }

  public onDisable(): void {
    if (this.app?.renderer?.events?.domElement) {
      this.app.renderer.events.domElement.removeEventListener("contextmenu", this.disableContextMenu);
      this.app.renderer.events.domElement.removeEventListener("wheel", this.onMouseWheel);
    }
    if (this.app?.ticker) {
      this.app.ticker.remove(this.update);
    }
  }

  override destroy(options?: boolean | IDestroyOptions | undefined): void {
    this.onDisable();
    super.destroy(options);
  }
}
