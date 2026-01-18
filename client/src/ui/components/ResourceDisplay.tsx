/**
 * 资源显示组件
 * 统一的资源图标和数量显示
 */

import { ResourceType } from "@hex-game/shared";
import { RESOURCE_ICONS, RESOURCE_NAMES } from "../../constants/game";

interface ResourceDisplayProps {
  type: ResourceType;
  amount: number;
  showName?: boolean;
  size?: "sm" | "md" | "lg";
  highlight?: boolean;
}

const sizeStyles = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

export function ResourceDisplay({
  type,
  amount,
  showName = false,
  size = "md",
  highlight = false,
}: ResourceDisplayProps) {
  return (
    <div
      className={`flex items-center gap-1 ${sizeStyles[size]} ${
        highlight ? "text-yellow-400" : ""
      }`}
    >
      <span>{RESOURCE_ICONS[type]}</span>
      <span className="font-semibold text-white">{amount}</span>
      {showName && <span className="text-white/70">{RESOURCE_NAMES[type]}</span>}
    </div>
  );
}
