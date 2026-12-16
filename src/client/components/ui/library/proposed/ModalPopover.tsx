/**
 * PROPOSED (not approved). Canonical Modal and Popover for the "modal-popover" role.
 *
 * Evidence: vaul Drawer overlay `fixed inset-0 bg-black/50 z-40` + content `fixed inset-0 z-50 ... bg-theme-light-bg
 * dark:bg-theme-dark-bg`; PopoverButton tooltip `text-sm bg-slate-400 p-2 rounded-md`; DatePicker dialog
 * `bg-slate-400 dark:bg-slate-500` with inline radius/shadow styles; react-sliding-pane (2 uses, no className).
 * Proposal: native <dialog> (focus trap, Esc and inert background for free) and a small disclosure popover.
 */
import React, { ReactNode, useEffect, useId, useRef, useState } from "react";
import { cx } from "../../primitives/cx";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** Buttons row. */
  footer?: ReactNode;
}

export const Modal = ({ open, onClose, title, children, footer }: ModalProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-full max-w-lg rounded-lg border border-slate-200 bg-theme-light-bg p-0 text-slate-800 shadow-xl backdrop:bg-black/50 dark:border-slate-700 dark:bg-theme-dark-bg dark:text-slate-200"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-300"
        >
          <i aria-hidden="true" className="icon-[solar--close-circle-bold] h-5 w-5" />
        </button>
      </div>
      <div className="px-4 py-4 text-sm">{children}</div>
      {footer && <div className="flex justify-end gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-700">{footer}</div>}
    </dialog>
  );
};

export interface PopoverProps {
  /** Text of the trigger button. */
  trigger: ReactNode;
  children: ReactNode;
  align?: "start" | "end";
}

/** Click-to-open panel anchored under its trigger. Esc or an outside click closes it and returns focus. */
export const Popover = ({ trigger, children, align = "start" }: PopoverProps) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={root} className="relative inline-block">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
      >
        {trigger}
        <i aria-hidden="true" className="icon-[solar--alt-arrow-down-linear] h-4 w-4" />
      </button>
      {open && (
        <div
          id={panelId}
          className={cx(
            "absolute z-20 mt-2 w-64 rounded-md bg-white p-3 text-sm text-slate-700 shadow-lg ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700",
            align === "end" ? "right-0" : "left-0",
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
};
