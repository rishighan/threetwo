/**
 * APPROVED 2026-12-16 (see ui/APPROVED.md; owner: "approve alert"). Canonical Alert for the "alert" role: a status banner.
 *
 * Tones come from `foundations.status` (the banner recipe: tinted background + readable text): danger / warning / info /
 * success. A leading Solar bold-duotone glyph per tone, an optional bold title, the message, an optional `action` (a Button,
 * e.g. Retry) and an optional dismiss: the larger `IconButton` (size md, 36px target, accessible name "Dismiss") in the tone's text colour.
 * Danger and warning interrupt (`role="alert"`); info and success are announced politely (`role="status"`).
 */
import React, { ReactNode } from "react";
import { cx } from "./cx";
import { Icon } from "./Icon";
import { IconButton } from "./Button";
import { bannerDismiss, status } from "../foundations";

export type AlertTone = "danger" | "warning" | "info" | "success";

const glyphs: Record<AlertTone, string> = {
  danger: "icon-[solar--danger-circle-bold-duotone]",
  warning: "icon-[solar--danger-triangle-bold-duotone]",
  info: "icon-[solar--info-circle-bold-duotone]",
  success: "icon-[solar--check-circle-bold-duotone]",
};

export interface AlertProps {
  tone: AlertTone;
  title?: ReactNode;
  children: ReactNode;
  /** A control on the right of the message, e.g. a Retry Button. */
  action?: ReactNode;
  /** Shows the dismiss IconButton (accessible name "Dismiss") when given. */
  onDismiss?: () => void;
  className?: string;
  id?: string;
  "data-testid"?: string;
}

export const Alert = ({ tone, title, children, action, onDismiss, className, id, "data-testid": testId }: AlertProps) => (
  <div
    id={id}
    data-testid={testId}
    role={tone === "danger" || tone === "warning" ? "alert" : "status"}
    className={cx("flex items-start gap-3 rounded-lg px-4 py-3 text-sm", status[tone], className)}
  >
    <Icon icon={glyphs[tone]} size="md" className="mt-0.5" />
    <div className="min-w-0 flex-1">
      {title && <p className="font-semibold">{title}</p>}
      <div className={title ? "mt-1" : undefined}>{children}</div>
    </div>
    {action && <div className="shrink-0">{action}</div>}
    {onDismiss && (
      <IconButton
        icon="icon-[solar--close-circle-bold-duotone]"
        label="Dismiss"
        onClick={onDismiss}
        size="md"
        colorClassName={bannerDismiss[tone]}
        className="-my-1.5 -mr-2.5 shrink-0"
      />
    )}
  </div>
);
