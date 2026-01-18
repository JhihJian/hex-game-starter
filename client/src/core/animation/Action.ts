/**
 * 动作基类
 */

import type { ActionManager } from "./ActionManager";

let actionId = 0;

export abstract class Action {
  public done = false;
  public queued: Action[] = [];
  public readonly id: number;
  private manager: ActionManager | null = null;

  constructor() {
    this.id = ++actionId;
  }

  /** 每帧更新，返回 true 表示完成 */
  abstract tick(delta: number): boolean;

  /** 将另一个动作加入队列（当前动作完成后执行） */
  queue(after: Action): this {
    this.queued.push(after);
    return this;
  }

  /** 设置动作管理器 */
  setManager(manager: ActionManager): this {
    this.manager = manager;
    return this;
  }

  /** 开始播放 */
  start(): this {
    if (this.manager) {
      this.manager.add(this);
    }
    return this;
  }

  /** 是否正在播放 */
  isPlaying(): boolean {
    return this.manager ? this.manager.has(this) : false;
  }

  /** 暂停 */
  pause(): this {
    if (this.manager) {
      this.manager.remove(this);
    }
    return this;
  }

  /** 重置 */
  reset(): this {
    this.done = false;
    return this;
  }

  /** 停止 */
  stop(): this {
    this.pause().reset();
    return this;
  }
}
