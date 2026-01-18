/**
 * 资源面板
 * 显示玩家当前的资源数量和游戏tick
 */

import { ResourceType, type PlayerResources, formatNumber } from "@hex-game/shared";
import { Panel } from "../components/Panel";
import { RESOURCE_ICONS, RESOURCE_NAMES } from "../../constants/game";

interface ResourcePanelProps {
  resources: PlayerResources;
  tick: number;
}

export function ResourcePanel({ resources, tick }: ResourcePanelProps) {
  return (
    <Panel className="min-w-[220px]">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-white">资源</h2>
        <span className="text-sm text-white/50 font-mono">Tick: {tick}</span>
      </div>

      <div className="space-y-3">
        {Object.entries(resources).map(([type, amount]) => (
          <div key={type} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">{RESOURCE_ICONS[type as ResourceType]}</span>
              <span className="text-white/80">{RESOURCE_NAMES[type as ResourceType]}</span>
            </div>
            <span className="text-white font-semibold">{formatNumber(Math.floor(amount))}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}
