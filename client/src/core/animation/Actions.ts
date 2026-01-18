/**
 * 动作工厂和管理器
 */

import { Action } from "./Action";
import type { ActionManager } from "./ActionManager";
import { Easing, type EasingFunction } from "./Easing";

/** 目标动作 - 平滑插值到目标值 */
export class TargetAction<T extends Record<string, unknown>> extends Action {
  private initialValue: Partial<T> = {};
  private time = 0;

  constructor(
    private target: T,
    private targetValue: Partial<T>,
    private seconds: number,
    private interpolation: EasingFunction = Easing.Linear
  ) {
    super();
  }

  tick(delta: number): boolean {
    // 初始化
    if (this.time === 0) {
      for (const key in this.targetValue) {
        const value = this.target[key];
        if (typeof value === "number") {
          (this.initialValue as Record<string, number>)[key] = value;
        } else if (this.isPointLike(value)) {
          (this.initialValue as Record<string, { x: number; y: number }>)[key] = {
            x: value.x,
            y: value.y,
          };
        }
      }
    }

    this.time += delta;
    const progress = Math.min(1, this.time / this.seconds);
    const factor = this.interpolation(progress);

    for (const key in this.targetValue) {
      const targetVal = this.targetValue[key];
      const initialVal = this.initialValue[key];

      if (typeof targetVal === "number" && typeof initialVal === "number") {
        (this.target as Record<string, number>)[key] = initialVal + (targetVal - initialVal) * factor;
      } else if (this.isPointLike(targetVal) && this.isPointLike(initialVal)) {
        const target = this.target[key] as { x: number; y: number };
        target.x = initialVal.x + (targetVal.x - initialVal.x) * factor;
        target.y = initialVal.y + (targetVal.y - initialVal.y) * factor;
      }
    }

    return progress >= 1;
  }

  private isPointLike(value: unknown): value is { x: number; y: number } {
    return (
      typeof value === "object" &&
      value !== null &&
      "x" in value &&
      "y" in value &&
      typeof (value as { x: unknown }).x === "number" &&
      typeof (value as { y: unknown }).y === "number"
    );
  }

  override reset(): this {
    this.time = 0;
    return super.reset();
  }
}

/** 延迟动作 */
export class Delay extends Action {
  private time = 0;

  constructor(private seconds: number) {
    super();
  }

  tick(delta: number): boolean {
    this.time += delta;
    return this.time >= this.seconds;
  }

  override reset(): this {
    this.time = 0;
    return super.reset();
  }
}

/** 执行函数动作 */
export class RunFunc extends Action {
  constructor(private fn: () => void) {
    super();
  }

  tick(): boolean {
    this.fn();
    return true;
  }
}

/** 顺序动作 */
export class Sequence extends Action {
  private index = 0;

  constructor(private actionList: Action[]) {
    super();
  }

  tick(delta: number): boolean {
    if (this.index >= this.actionList.length) return true;

    if (this.actionList[this.index].tick(delta)) {
      this.index++;
    }
    return this.index >= this.actionList.length;
  }

  override reset(): this {
    this.index = 0;
    this.actionList.forEach((a) => a.reset());
    return super.reset();
  }
}

/** 并行动作 */
export class Parallel extends Action {
  constructor(private actionList: Action[]) {
    super();
  }

  tick(delta: number): boolean {
    let allDone = true;
    for (const action of this.actionList) {
      if (!action.done) {
        if (action.tick(delta)) {
          action.done = true;
        } else {
          allDone = false;
        }
      }
    }
    return allDone;
  }

  override reset(): this {
    this.actionList.forEach((a) => a.reset());
    return super.reset();
  }
}

/** 重复动作 */
export class Repeat extends Action {
  private count = 0;

  constructor(
    private action: Action,
    private times = -1
  ) {
    super();
  }

  tick(delta: number): boolean {
    if (this.action.tick(delta)) {
      this.count++;
      if (this.times >= 0 && this.count >= this.times) {
        return true;
      }
      this.action.reset();
    }
    return false;
  }

  override reset(): this {
    this.count = 0;
    this.action.reset();
    return super.reset();
  }
}

/**
 * 创建绑定到特定 ActionManager 的动作工厂
 */
export function createActions(manager: ActionManager) {
  return {
    /** 插值到目标值 */
    to<T extends Record<string, unknown>>(
      target: T,
      targetValue: Partial<T>,
      seconds: number,
      interpolation: EasingFunction = Easing.Linear
    ): Action {
      return new TargetAction(target, targetValue, seconds, interpolation).setManager(manager);
    },

    /** 延迟 */
    delay(seconds: number): Action {
      return new Delay(seconds).setManager(manager);
    },

    /** 执行函数 */
    runFunc(fn: () => void): Action {
      return new RunFunc(fn).setManager(manager);
    },

    /** 顺序执行 */
    sequence(...actionList: Action[]): Action {
      return new Sequence(actionList).setManager(manager);
    },

    /** 并行执行 */
    parallel(...actionList: Action[]): Action {
      return new Parallel(actionList).setManager(manager);
    },

    /** 重复执行 (-1 表示无限循环) */
    repeat(action: Action, times = -1): Action {
      return new Repeat(action, times).setManager(manager);
    },

    /** 开始一个动作 */
    start(action: Action): Action {
      return action.setManager(manager).start();
    },

    /** 获取当前活动动作数量 */
    get activeCount(): number {
      return manager.activeCount;
    },
  };
}
