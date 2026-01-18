/**
 * 动作管理器
 * 管理动作的生命周期和更新循环
 */

import type { Action } from "./Action";

export class ActionManager {
  private actions = new Map<number, Action>();

  /** 添加动作到管理器 */
  add(action: Action): void {
    this.actions.set(action.id, action);
  }

  /** 移除动作 */
  remove(action: Action): void {
    this.actions.delete(action.id);
  }

  /** 检查动作是否在播放 */
  has(action: Action): boolean {
    return this.actions.has(action.id);
  }

  /** 每帧更新所有动作 */
  tick(delta: number): void {
    for (const [id, action] of this.actions) {
      const done = action.tick(delta);
      if (done) {
        action.done = true;
        this.actions.delete(id);
        // 执行队列中的后续动作
        for (const queued of action.queued) {
          this.add(queued);
        }
        action.queued = [];
      }
    }
  }

  /** 停止所有动作 */
  stopAll(): void {
    this.actions.clear();
  }

  /** 获取当前活动动作数量 */
  get activeCount(): number {
    return this.actions.size;
  }
}
