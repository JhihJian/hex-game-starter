/**
 * 游戏服务器入口
 */

import { GameServer } from "./Server";

const PORT = Number(process.env.PORT) || 8000;

const server = new GameServer(PORT);

console.log(`🎮 Hex Game Server starting on port ${PORT}...`);

server.start();

// 优雅关闭
process.on("SIGINT", () => {
  console.log("\n🛑 Shutting down server...");
  server.stop();
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\n🛑 Shutting down server...");
  server.stop();
  process.exit(0);
});
