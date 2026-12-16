/**
 * @fileoverview Reusable alert card component for displaying status messages.
 * Supports multiple variants (error, warning, info, success) with consistent
 * styling and optional dismiss functionality.
 * @module components/shared/AlertCard
 */

import React, { ReactElement, ReactNode } from "react";
import type { AlertVariant, AlertCardProps } from "../../types";
import { Icon, IconButton } from "../primitives";
import { bannerDismiss } from "../foundations";

const variantStyles: Record<AlertVariant, {
  container: string;
  border: string;
  icon: string;
  iconClass: string;
  title: string;
  text: string;
}> = {
  error: {
    container: "bg-red-50 dark:bg-red-900/20",
    border: "border-red-500",
    icon: "text-red-600 dark:text-red-400",
    iconClass: "icon-[solar--danger-circle-bold-duotone]",
    title: "text-red-800 dark:text-red-300",
    text: "text-red-700 dark:text-red-400",
  },
  warning: {
    container: "bg-amber-50 dark:bg-amber-900/20",
    border: "border-amber-300",
    icon: "text-amber-600 dark:text-amber-400",
    iconClass: "icon-[solar--danger-triangle-bold-duotone]",
    title: "text-amber-800 dark:text-amber-300",
    text: "text-amber-700 dark:text-amber-400",
  },
  info: {
    container: "bg-blue-50 dark:bg-blue-900/20",
    border: "border-blue-500",
    icon: "text-blue-600 dark:text-blue-400",
    iconClass: "icon-[solar--info-circle-bold-duotone]",
    title: "text-blue-800 dark:text-blue-300",
    text: "text-blue-700 dark:text-blue-400",
  },
  success: {
    container: "bg-green-50 dark:bg-green-900/20",
    border: "border-green-500",
    icon: "text-green-600 dark:text-green-400",
    iconClass: "icon-[solar--check-circle-bold-duotone]",
    title: "text-green-800 dark:text-green-300",
    text: "text-green-700 dark:text-green-400",
  },
};

/**
 * A reusable alert card component for displaying messages with consistent styling.
 * 
 * @example
 * ```tsx
 * <AlertCard variant="error" title="Import Error" onDismiss={() => setError(null)}>
 *   {errorMessage}
 * </AlertCard>
 * ```
 */
export function AlertCard({
  variant,
  title,
  children,
  onDismiss,
  className = "",
}: AlertCardProps): ReactElement {
  const styles = variantStyles[variant];

  return (
    <div
      className={`rounded-lg border-l-4 ${styles.border} ${styles.container} p-4 ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className={`w-6 h-6 ${styles.icon} mt-0.5 shrink-0`}>
          <Icon icon={styles.iconClass} size="lg" />
        </span>
        <div className="flex-1 min-w-0">
          {title && (
            <p className={`font-semibold ${styles.title}`}>{title}</p>
          )}
          <div className={`text-sm ${styles.text} ${title ? "mt-1" : ""}`}>
            {children}
          </div>
        </div>
        {onDismiss && (
          <IconButton
            icon="icon-[solar--close-circle-bold-duotone]"
            label="Dismiss"
            onClick={onDismiss}
            size="md"
            colorClassName={bannerDismiss[(variant === "error" ? "danger" : variant) as keyof typeof bannerDismiss]}
            className="-my-1 -mr-1 shrink-0"
          />
        )}
      </div>
    </div>
  );
}

export default AlertCard;
