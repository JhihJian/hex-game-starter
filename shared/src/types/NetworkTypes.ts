/**
 * 网络通信类型定义
 */

import type { BuildingType, IGameState, ITileData, PlayerResources } from "./GameTypes";
import type { Tile } from "../hex/Grid";

/** 消息类型 */
export enum MessageType {
  Welcome = 1,
  GameState = 2,
  TileUpdate = 3,
  Chat = 4,
  RPC = 5,
  Error = 6,
}

/** 基础消息接口 */
export interface IMessage {
  type: MessageType;
}

/** 欢迎消息 */
export interface IWelcomeMessage extends IMessage {
  type: MessageType.Welcome;
  playerId: string;
  serverTime: number;
}

/** 游戏状态消息 */
export interface IGameStateMessage extends IMessage {
  type: MessageType.GameState;
  state: IGameState;
}

/** 瓦片更新消息 */
export interface ITileUpdateMessage extends IMessage {
  type: MessageType.TileUpdate;
  tiles: Array<{ tile: Tile; data: ITileData }>;
}

/** 聊天消息 */
export interface IChatMessage extends IMessage {
  type: MessageType.Chat;
  playerId: string;
  playerName: string;
  content: string;
  timestamp: number;
}

/** RPC 消息 */
export interface IRPCMessage extends IMessage {
  type: MessageType.RPC;
  id: number;
  method?: string;
  params?: unknown[];
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

/** 错误消息 */
export interface IErrorMessage extends IMessage {
  type: MessageType.Error;
  code: number;
  message: string;
}

/** 所有消息类型联合 */
export type AllMessageTypes =
  | IWelcomeMessage
  | IGameStateMessage
  | ITileUpdateMessage
  | IChatMessage
  | IRPCMessage
  | IErrorMessage;

/** RPC 方法定义 */
export interface IRPCMethods {
  // 认证
  login(token: string): Promise<{ playerId: string; playerName: string }>;
  logout(): Promise<void>;

  // 游戏操作
  getGameState(): Promise<IGameState>;
  buildBuilding(tile: Tile, building: BuildingType): Promise<ITileData>;
  upgradeBuilding(tile: Tile): Promise<ITileData>;
  demolishBuilding(tile: Tile): Promise<ITileData>;

  // 聊天
  sendChat(content: string): Promise<void>;

  // 资源
  getResources(): Promise<PlayerResources>;
}

/** 连接状态 */
export enum ConnectionState {
  Disconnected = "disconnected",
  Connecting = "connecting",
  Connected = "connected",
  Reconnecting = "reconnecting",
}

/** 连接配置 */
export interface IConnectionConfig {
  url: string;
  reconnectInterval: number;
  maxReconnectAttempts: number;
  heartbeatInterval: number;
}

/** 默认连接配置 */
export const DEFAULT_CONNECTION_CONFIG: IConnectionConfig = {
  url: "ws://localhost:8000",
  reconnectInterval: 3000,
  maxReconnectAttempts: 10,
  heartbeatInterval: 30000,
};
