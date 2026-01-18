/**
 * 游戏服务器
 */

import { WebSocketServer, WebSocket } from "ws";
import { encode, decode } from "@msgpack/msgpack";
import {
  MessageType,
  type IWelcomeMessage,
  type IChatMessage,
  type IRPCMessage,
  type AllMessageTypes,
  uuid4,
} from "@hex-game/shared";

interface PlayerSession {
  id: string;
  name: string;
  socket: WebSocket;
  lastHeartbeat: number;
}

export class GameServer {
  private wss: WebSocketServer | null = null;
  private sessions = new Map<string, PlayerSession>();
  private chatHistory: IChatMessage[] = [];
  private heartbeatCheckTimer: NodeJS.Timeout | null = null;

  constructor(private port: number) {}

  start(): void {
    this.wss = new WebSocketServer({ port: this.port });

    this.wss.on("connection", this.handleConnection.bind(this));

    this.wss.on("listening", () => {
      console.log(`✅ Server listening on ws://localhost:${this.port}`);
    });

    this.wss.on("error", (error) => {
      console.error("❌ Server error:", error);
    });

    // 定期检查心跳
    this.heartbeatCheckTimer = setInterval(() => this.checkHeartbeats(), 30000);
  }

  stop(): void {
    if (this.heartbeatCheckTimer) {
      clearInterval(this.heartbeatCheckTimer);
      this.heartbeatCheckTimer = null;
    }
    if (this.wss) {
      this.sessions.forEach((session) => {
        session.socket.close();
      });
      this.wss.close();
      this.wss = null;
    }
  }

  private handleConnection(socket: WebSocket): void {
    const sessionId = uuid4();
    const playerName = `Player_${sessionId.substring(0, 6)}`;

    const session: PlayerSession = {
      id: sessionId,
      name: playerName,
      socket,
      lastHeartbeat: Date.now(),
    };

    this.sessions.set(sessionId, session);
    console.log(`👤 Player connected: ${playerName} (${sessionId})`);

    // 发送欢迎消息
    const welcomeMsg: IWelcomeMessage = {
      type: MessageType.Welcome,
      playerId: sessionId,
      serverTime: Date.now(),
    };
    this.send(socket, welcomeMsg);

    // 发送聊天历史
    if (this.chatHistory.length > 0) {
      this.chatHistory.forEach((msg) => this.send(socket, msg));
    }

    // 监听消息
    socket.on("message", (data) => {
      try {
        const message = decode(data as Buffer) as AllMessageTypes;
        this.handleMessage(session, message);
      } catch (error) {
        console.error("❌ Failed to decode message:", error);
      }
    });

    // 断开连接
    socket.on("close", () => {
      this.sessions.delete(sessionId);
      console.log(`👋 Player disconnected: ${playerName}`);
      this.broadcastSystemMessage(`${playerName} left the game`);
    });

    socket.on("error", (error) => {
      console.error(`❌ Socket error for ${playerName}:`, error);
    });

    // 广播加入消息
    this.broadcastSystemMessage(`${playerName} joined the game`);
  }

  private handleMessage(session: PlayerSession, message: AllMessageTypes): void {
    session.lastHeartbeat = Date.now();

    switch (message.type) {
      case MessageType.RPC:
        this.handleRPC(session, message as IRPCMessage);
        break;
      case MessageType.Chat:
        this.handleChat(session, message as IChatMessage);
        break;
      default:
        console.warn(`⚠️ Unknown message type: ${message.type}`);
    }
  }

  private handleRPC(session: PlayerSession, message: IRPCMessage): void {
    const { id, method, params } = message;

    // 检查 id 是否存在
    if (id === undefined) {
      console.error("❌ RPC message missing id");
      return;
    }

    let result: unknown;
    let error: { code: number; message: string } | undefined;

    try {
      switch (method) {
        case "ping":
          result = { pong: Date.now() };
          break;
        case "getPlayerList":
          result = Array.from(this.sessions.values()).map((s) => ({
            id: s.id,
            name: s.name,
          }));
          break;
        case "rename":
          const newName = params?.[0] as string;
          if (newName && newName.length >= 2 && newName.length <= 20) {
            const oldName = session.name;
            session.name = newName;
            result = { success: true };
            this.broadcastSystemMessage(`${oldName} renamed to ${newName}`);
          } else {
            error = { code: 400, message: "Invalid name" };
          }
          break;
        default:
          error = { code: 404, message: `Method not found: ${method}` };
      }
    } catch (e) {
      error = { code: 500, message: String(e) };
    }

    // 发送 RPC 响应
    const response: IRPCMessage = {
      type: MessageType.RPC,
      id,
      result,
      error,
    };
    this.send(session.socket, response);
  }

  private handleChat(session: PlayerSession, message: IChatMessage): void {
    const chatMsg: IChatMessage = {
      type: MessageType.Chat,
      playerId: session.id,
      playerName: session.name,
      content: message.content.substring(0, 200), // 限制长度
      timestamp: Date.now(),
    };

    this.chatHistory.push(chatMsg);

    // 保留最近 100 条消息
    if (this.chatHistory.length > 100) {
      this.chatHistory = this.chatHistory.slice(-100);
    }

    // 广播给所有玩家
    this.broadcast(chatMsg);
  }

  private broadcastSystemMessage(content: string): void {
    const msg: IChatMessage = {
      type: MessageType.Chat,
      playerId: "system",
      playerName: "System",
      content,
      timestamp: Date.now(),
    };
    this.broadcast(msg);
  }

  private send(socket: WebSocket, message: AllMessageTypes): void {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(encode(message));
    }
  }

  private broadcast(message: AllMessageTypes): void {
    const encoded = encode(message);
    this.sessions.forEach((session) => {
      if (session.socket.readyState === WebSocket.OPEN) {
        session.socket.send(encoded);
      }
    });
  }

  private checkHeartbeats(): void {
    const now = Date.now();
    const timeout = 60000; // 60 秒超时

    this.sessions.forEach((session, id) => {
      if (now - session.lastHeartbeat > timeout) {
        console.log(`⏰ Player ${session.name} timed out`);
        session.socket.close();
        this.sessions.delete(id);
      }
    });
  }

  get playerCount(): number {
    return this.sessions.size;
  }
}
