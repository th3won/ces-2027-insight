import type { CSSProperties } from "react";

/**
 * Shared theme-adaptive Recharts Tooltip styling using CSS custom properties
 * so tooltips remain crisp and readable in both Dark and Light modes.
 */
export const RECHARTS_TOOLTIP_STYLE: {
  contentStyle: CSSProperties;
  itemStyle: CSSProperties;
  labelStyle: CSSProperties;
} = {
  contentStyle: {
    backgroundColor: "var(--bg-surface)",
    borderColor: "var(--border-subtle)",
    color: "var(--text-primary)",
    borderRadius: "8px",
    fontSize: "12px",
  },
  itemStyle: {
    color: "var(--text-primary)",
  },
  labelStyle: {
    color: "var(--text-secondary)",
    fontWeight: 600,
    marginBottom: "2px",
  },
};
