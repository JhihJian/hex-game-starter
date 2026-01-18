/**
 * 统一的面板容器组件
 * 提供一致的样式和布局
 */

import { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

interface PanelProps {
  children: ReactNode;
  title?: string;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
}

const paddingStyles = {
  none: "p-0",
  sm: "p-2",
  md: "p-4",
  lg: "p-6",
};

export function Panel({ children, title, className, padding = "md" }: PanelProps) {
  return (
    <div
      className={twMerge(
        "bg-game-panel border border-game-border rounded-lg shadow-lg",
        paddingStyles[padding],
        className
      )}
    >
      {title && (
        <h3 className="text-lg font-semibold text-white mb-3 border-b border-game-border pb-2">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
}
