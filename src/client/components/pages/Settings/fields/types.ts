import type { ISettingDef } from "threetwo-ui-typings";

export interface FieldProps<T = unknown> {
  id: string;
  def: ISettingDef;
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  /** Id of the element holding this field's error text, if any. Marks the control invalid. */
  errorId?: string;
  /** Space-separated ids that describe the control (error and help). Defaults to `errorId`. */
  describedBy?: string;
}

/** aria-invalid only when the row has an error; aria-describedby only when there is something to point at. */
export const a11y = (errorId?: string, describedBy?: string) => {
  const ids = describedBy ?? errorId;
  return {
    ...(errorId ? { "aria-invalid": true as const } : {}),
    ...(ids ? { "aria-describedby": ids } : {}),
  };
};
