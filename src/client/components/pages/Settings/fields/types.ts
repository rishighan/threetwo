import type { ISettingDef } from "threetwo-ui-typings";

export interface FieldProps<T = unknown> {
  id: string;
  def: ISettingDef;
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}

export const inputClass =
  "block w-full rounded-lg border border-gray-300 bg-white p-2 text-sm text-gray-900 disabled:opacity-50 dark:border-gray-600 dark:bg-slate-700 dark:text-white";
