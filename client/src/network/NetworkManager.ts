/**
 * 网络管理器
 * 负责WebSocket连接、消息收发、RPC调用
 */

import { encode, decode } from "@msgpack/msgpack";
import {
  TypedEvent,
  MessageType,
  ConnectionState,
  DEFAULT_CONNECTION_CONFIG,
  type AllMessageTypes,
  type IWelcomeMessage,
  type IGameStateMessage,
  type IChatMessage,
  type IRPCMessage,
  type IConnectionConfig,
} from "@hex-game/shared";

export class NetworkManager {
  private ws: WebSocket | null = null;
  private state: ConnectionState = ConnectionState.Disconnected;
  private reconnectAttempts = 0;
  private reconnectTimer: number | null = null;
  private heartbeatTimer: number | null = null;
  private rpcId = 0;
  private pendingRPCs = new Map<number, {
    resolve: (result: any) => void;
    reject: (error: Error) => void;
    timeoutId: number;
  }>();

  public playerId: string | null = null;

  // 事件
  public readonly onConnected = new TypedEvent<void>();
  public readonly onDisconnected = new TypedEvent<void>();
  public readonly onWelcome = new TypedEvent<IWelcomeMessage>();
  public readonly onGameState = new TypedEvent<IGameStateMessage>();
  public readonly onChat = new TypedEvent<IChatMessage>();
  public readonly onError = new TypedEvent<string>();

  constructor(private config: IConnectionConfig = DEFAULT_CONNECTION_CONFIG) {}

  /**
   * 连接到服务器
   */
  public connect(): void {
    if (this.state === ConnectionState.Connected || this.state === ConnectionState.Connecting) {
      return;
    }

    this.state = ConnectionState.Connecting;
    console.log(`🔌 Connecting to ${this.config.url}...`);

    try {
      this.ws = new WebSocket(this.config.url);
      this.ws.binaryType = "arraybuffer";

      this.ws.onopen = this.handleOpen.bind(this);
      this.ws.onclose = this.handleClose.bind(this);
      this.ws.onerror = this.handleError.bind(this);
      this.ws.onmessage = this.handleMessage.bind(this);
    } catch (error) {
      console.error("❌ Failed to create WebSocket:", error);
      this.scheduleReconnect();
    }
  }

  /**
   * 断开连接
   */
  public disconnect(): void {
    this.reconnectAttempts = this.config.maxReconnectAttempts; // 阻止重连
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.state = ConnectionState.Disconnected;
  }

  /**
   * 发送消息
   */
  private send(message: AllMessageTypes): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const encoded = encode(message);
      this.ws.send(encoded);
    } else {
      console.warn("⚠️ Cannot send message: WebSocket not connected");
    }
  }

  /**
   * RPC调用
   */
  public async rpc<T = unknown>(method: string, ...params: unknown[]): Promise<T> {
    return new Promise((resolve, reject) => {
      const id = ++this.rpcId;

      // 超时处理
      const timeoutId = window.setTimeout(() => {
        if (this.pendingRPCs.has(id)) {
          this.pendingRPCs.delete(id);
          reject(new Error(`RPC timeout: ${method}`));
        }
      }, 10000);

      this.pendingRPCs.set(id, { resolve, reject, timeoutId });

      const message: IRPCMessage = {
        type: MessageType.RPC,
        id,
        method,
        params,
      };

      this.send(message);
    });
  }

  /**
   * 发送聊天消息
   */
  public sendChat(content: string): void {
    const message: IChatMessage = {
      type: MessageType.Chat,
      playerId: this.playerId || "unknown",
      playerName: "Player",
      content,
      timestamp: Date.now(),
    };
    this.send(message);
  }

  private handleOpen(): void {
    console.log("✅ WebSocket connected");
    this.state = ConnectionState.Connected;
    this.reconnectAttempts = 0;
    this.onConnected.emit();

    // 启动心跳
    this.startHeartbeat();
  }

  private handleClose(): void {
    console.log("🔌 WebSocket disconnected");
    this.state = ConnectionState.Disconnected;
    this.onDisconnected.emit();

    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }

    // 尝试重连
    this.scheduleReconnect();
  }

  private handleError(event: Event): void {
    console.error("❌ WebSocket error:", event);
    this.onError.emit("WebSocket connection error");
  }

  private handleMessage(event: MessageEvent): void {
    try {
      const message = decode(new Uint8Array(event.data)) as AllMessageTypes;
      this.processMessage(message);
    } catch (error) {
      console.error("❌ Failed to decode message:", error);
    }
  }

  private processMessage(message: AllMessageTypes): void {
    switch (message.type) {
      case MessageType.Welcome:
        this.handleWelcome(message as IWelcomeMessage);
        break;
      case MessageType.GameState:
        this.onGameState.emit(message as IGameStateMessage);
        break;
      case MessageType.Chat:
        this.onChat.emit(message as IChatMessage);
        break;
      case MessageType.RPC:
        this.handleRPCResponse(message as IRPCMessage);
        break;
      case MessageType.Error:
        console.error("Server error:", message);
        break;
      default:
        console.warn("Unknown message type:", message);
    }
  }

  private handleWelcome(message: IWelcomeMessage): void {
    this.playerId = message.playerId;
    console.log(`👋 Welcome! Player ID: ${this.playerId}`);
    this.onWelcome.emit(message);
  }

  private handleRPCResponse(message: IRPCMessage): void {
    // 检查 id 是否存在
    if (message.id === undefined) {
      console.error("❌ RPC response missing id");
      return;
    }

    const pending = this.pendingRPCs.get(message.id);
    if (!pending) return;

    this.pendingRPCs.delete(message.id);
    clearTimeout(pending.timeoutId);

    if (message.error) {
      pending.reject(new Error(message.error.message));
    } else {
      pending.resolve(message.result);
    }
  }

  private startHeartbeat(): void {
    this.heartbeatTimer = window.setInterval(() => {
      this.rpc("ping").catch(() => {
        console.warn("⚠️ Heartbeat failed");
      });
    }, this.config.heartbeatInterval);
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
      console.error("❌ Max reconnect attempts reached");
      return;
    }

    this.reconnectAttempts++;
    this.state = ConnectionState.Reconnecting;

    console.log(`🔄 Reconnecting in ${this.config.reconnectInterval}ms (attempt ${this.reconnectAttempts}/${this.config.maxReconnectAttempts})`);

    this.reconnectTimer = window.setTimeout(() => {
      this.connect();
    }, this.config.reconnectInterval);
  }

  public getState(): ConnectionState {
    return this.state;
  }

  public isConnected(): boolean {
    return this.state === ConnectionState.Connected;
  }
}
