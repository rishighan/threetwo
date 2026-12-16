/**
 * @fileoverview Reusable stats card component for displaying numeric metrics.
 * Used for dashboards and import statistics displays.
 * @module components/shared/StatsCard
 */

import React, { ReactElement } from "react";
import type { StatsCardProps } from "../../types";
import { type } from "../foundations";

/**
 * A reusable stats card component for displaying numeric metrics.
 * 
 * @example
 * ```tsx
 * <StatsCard 
 *   value={42} 
 *   label="imported in database" 
 *   backgroundColor="#d8dab2"
 *   valueColor="text-slate-800"
 * />
 * ```
 */
export function StatsCard({
  value,
  label,
  backgroundColor = "#6b7280",
  valueColor = "text-white",
  labelColor = "text-slate-200",
  className = "",
}: StatsCardProps): ReactElement {
  const isHexColor = backgroundColor.startsWith("#") || backgroundColor.startsWith("rgb");
  
  return (
    <div
      className={`rounded-lg p-6 text-center ${!isHexColor ? backgroundColor : ""} ${className}`}
      style={isHexColor ? { backgroundColor } : undefined}
    >
      <div className={`${type.stat} ${valueColor} mb-2`}>{value}</div>
      <div className={`text-sm ${labelColor} font-medium`}>{label}</div>
    </div>
  );
}

export default StatsCard;
