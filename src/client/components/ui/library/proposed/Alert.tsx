/**
 * PROPOSED (not approved). Canonical Alert for the "alert" role; folds AlertBanner and AlertCard,
 * which are near-duplicates (`rounded-lg border-s-4|border-l-4 ${border} ${bg} p-4`, same severity maps
 * except success = emerald vs green and warning border amber-500 vs amber-300).
 */
import React, { ReactNode } from "react";
import { cx, IconButton } from "../../primitives";
import { bannerDismiss } from "../../foundations";

export type AlertTone = "error" | "warning" | "info" | "success";

const tones: Record<AlertTone, { box: string; title: string; text: string; icon: string; iconClass: string }> = {
  error: {
    box: "border-red-500 bg-red-50 dark:bg-red-900/20",
    title: "text-red-800 dark:text-red-300",
    text: "text-red-700 dark:text-red-400",
    icon: "text-red-600 dark:text-red-400",
    iconClass: "icon-[solar--danger-circle-bold-duotone]",
  },
  warning: {
    box: "border-amber-500 bg-amber-50 dark:bg-amber-900/20",
    title: "text-amber-800 dark:text-amber-300",
    text: "text-amber-700 dark:text-amber-400",
    icon: "text-amber-600 dark:text-amber-400",
    iconClass: "icon-[solar--danger-triangle-bold-duotone]",
  },
  info: {
    box: "border-blue-500 bg-blue-50 dark:bg-blue-900/20",
    title: "text-blue-800 dark:text-blue-300",
    text: "text-blue-700 dark:text-blue-400",
    icon: "text-blue-600 dark:text-blue-400",
    iconClass: "icon-[solar--info-circle-bold-duotone]",
  },
  success: {
    box: "border-green-500 bg-green-50 dark:bg-green-900/20",
    title: "text-green-800 dark:text-green-300",
    text: "text-green-700 dark:text-green-400",
    icon: "text-green-600 dark:text-green-400",
    iconClass: "icon-[solar--check-circle-bold-duotone]",
  },
};

export interface AlertProps {
  tone: AlertTone;
  title?: ReactNode;
  children: ReactNode;
  /** Shows a dismiss button when given. */
  onDismiss?: () => void;
  className?: string;
}

/** Errors and warnings interrupt (role="alert"); info and success are announced politely (role="status"). */
export const Alert = ({ tone, title, children, onDismiss, className }: AlertProps) => {
  const t = tones[tone];
  return (
    <div
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={cx("rounded-lg border-s-4 p-4", t.box, className)}
    >
      <div className="flex items-start gap-3">
        <i aria-hidden="true" className={cx(t.iconClass, t.icon, "mt-0.5 h-5 w-5 shrink-0")} />
        <div className="min-w-0 flex-1">
          {title && <p className={cx("font-semibold", t.title)}>{title}</p>}
          <div className={cx("text-sm", t.text, title ? "mt-1" : undefined)}>{children}</div>
        </div>
        {onDismiss && (
          <IconButton
            icon="icon-[solar--close-circle-bold-duotone]"
            label="Dismiss"
            onClick={onDismiss}
            size="md"
            colorClassName={bannerDismiss[tone === "error" ? "danger" : tone]}
            className="-my-1 -mr-1 shrink-0"
          />
        )}
      </div>
    </div>
  );
};
