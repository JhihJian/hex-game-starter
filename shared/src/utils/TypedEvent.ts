/**
 * 类型化事件系统
 * 提供类型安全的事件发布/订阅功能
 */

export type Listener<T> = (event: T) => void;

export interface Disposable {
  dispose(): void;
}

/**
 * 类型化事件类
 * 用于创建类型安全的事件
 *
 * @example
 * ```ts
 * const onPlayerMove = new TypedEvent<{ x: number; y: number }>();
 *
 * // 订阅事件
 * const dispose = onPlayerMove.on((pos) => {
 *   console.log(`Player moved to ${pos.x}, ${pos.y}`);
 * });
 *
 * // 发送事件
 * onPlayerMove.emit({ x: 10, y: 20 });
 *
 * // 取消订阅
 * dispose.dispose();
 * ```
 */
export class TypedEvent<T> {
  private listeners: Listener<T>[] = [];
  private listenersOnce: Listener<T>[] = [];

  /** 订阅事件，返回可用于取消订阅的对象 */
  on = (listener: Listener<T>): Disposable => {
    this.listeners.push(listener);
    return {
      dispose: () => this.off(listener),
    };
  };

  /** 订阅一次性事件 */
  once = (listener: Listener<T>): void => {
    this.listenersOnce.push(listener);
  };

  /** 取消订阅 */
  off = (listener: Listener<T>): void => {
    const callbackIndex = this.listeners.indexOf(listener);
    if (callbackIndex > -1) {
      this.listeners.splice(callbackIndex, 1);
    }
  };

  /** 发送事件 */
  emit = (event: T): void => {
    // 通知所有普通监听器
    this.listeners.forEach((listener) => listener(event));

    // 处理一次性监听器
    if (this.listenersOnce.length > 0) {
      const toCall = this.listenersOnce;
      this.listenersOnce = [];
      toCall.forEach((listener) => listener(event));
    }
  };

  /** 将事件管道到另一个事件 */
  pipe = (te: TypedEvent<T>): Disposable => {
    return this.on((e) => te.emit(e));
  };

  /** 获取当前监听器数量 */
  get listenerCount(): number {
    return this.listeners.length + this.listenersOnce.length;
  }

  /** 清除所有监听器 */
  clear(): void {
    this.listeners = [];
    this.listenersOnce = [];
  }
}
