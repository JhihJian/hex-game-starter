/**
 * 资源面板
 */

import { ResourceType, type PlayerResources, formatNumber } from "@hex-game/shared";

interface ResourcePanelProps {
  resources: PlayerResources;
  tick: number;
}

const RESOURCE_ICONS: Record<ResourceType, string> = {
  [ResourceType.Wood]: "🪵",
  [ResourceType.Stone]: "🪨",
  [ResourceType.Food]: "🌾",
  [ResourceType.Gold]: "💰",
};

const RESOURCE_NAMES: Record<ResourceType, string> = {
  [ResourceType.Wood]: "Wood",
  [ResourceType.Stone]: "Stone",
  [ResourceType.Food]: "Food",
  [ResourceType.Gold]: "Gold",
};

export function ResourcePanel({ resources, tick }: ResourcePanelProps) {
  return (
    <div className="panel p-4 min-w-[200px]">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-white">Resources</h2>
        <span className="text-sm text-white/50">Tick: {tick}</span>
      </div>

      <div className="space-y-2">
        {Object.entries(resources).map(([type, amount]) => (
          <div key={type} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">{RESOURCE_ICONS[type as ResourceType]}</span>
              <span className="text-white/80">{RESOURCE_NAMES[type as ResourceType]}</span>
            </div>
            <span className="text-white font-medium">{formatNumber(Math.floor(amount))}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
