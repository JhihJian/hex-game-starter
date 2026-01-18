import { useEffect, useRef, useState } from "react";
import { Game } from "./game/Game";
import { GameLayout } from "./ui/layouts/GameLayout";
import type { IGameState } from "@hex-game/shared";

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [gameState, setGameState] = useState<IGameState | null>(null);
  const [selectedTile, setSelectedTile] = useState<number | null>(null);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    // 从环境变量读取网络配置
    const enableNetwork = import.meta.env.VITE_ENABLE_NETWORK === "true";
    const serverUrl = import.meta.env.VITE_SERVER_URL || "ws://localhost:8000";

    const game = new Game(containerRef.current, {
      enableNetwork,
      serverUrl,
    });
    gameRef.current = game;

    // 监听游戏状态变化
    game.onStateChanged.on((state) => {
      // 创建新对象引用，触发 React 重新渲染
      setGameState({ ...state });
    });

    game.onTileSelected.on((tile) => {
      setSelectedTile(tile);
    });

    // 初始化游戏
    game.init().then(() => {
      setGameState(game.getState());
    });

    return () => {
      game.destroy();
      gameRef.current = null;
    };
  }, []);

  return (
    <div className="w-full h-full relative">
      {/* Pixi.js 画布容器 */}
      <div ref={containerRef} className="absolute inset-0" />

      {/* React UI 覆盖层 */}
      <GameLayout
        gameState={gameState}
        selectedTile={selectedTile}
        onBuild={(building) => {
          if (selectedTile !== null && gameRef.current) {
            gameRef.current.buildAt(selectedTile, building);
          }
        }}
        onUpgrade={() => {
          if (selectedTile !== null && gameRef.current) {
            gameRef.current.upgradeBuilding(selectedTile);
          }
        }}
        onDemolish={() => {
          if (selectedTile !== null && gameRef.current) {
            gameRef.current.demolishBuilding(selectedTile);
          }
        }}
      />
    </div>
  );
}
