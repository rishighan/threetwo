import React from "react";
import { a11y, FieldProps, inputClass } from "./types";

const NUMBER_RE = /^-?\d+(\.\d+)?$/;

/** Returns the parsed list, or an error message for a bad numeric line. */
export const parseList = (text: string, itemType?: "string" | "number"): unknown[] | string => {
  const items = text.split("\n").map((s) => s.trim()).filter(Boolean);
  if (itemType !== "number") return items;
  const bad = items.find((s) => !NUMBER_RE.test(s) || !Number.isFinite(Number(s)));
  return bad !== undefined ? `"${bad}" is not a number` : items.map(Number);
};

interface Props extends FieldProps {
  onError?: (message: string | null) => void;
}

/** One item per line. Lists holding objects (legacy hubs) are read-only here. */
export const ListField = ({ id, def, value, onChange, disabled, errorId, onError }: Props) => {
  const [draft, setDraft] = React.useState<{ text: string; base: unknown } | null>(null);
  const list = Array.isArray(value) ? value : [];
  if (list.some((v) => v !== null && typeof v === "object")) {
    return (
      <p id={id} className="text-sm text-gray-600">
        {list.length} entries — edited in its dedicated panel
      </p>
    );
  }
  // A draft only applies while the form value is still the one it was typed against.
  const text = draft && draft.base === value ? draft.text : list.join("\n");
  return (
    <textarea
      id={id}
      {...a11y(errorId)}
      rows={3}
      className={inputClass}
      value={text}
      disabled={disabled}
      onChange={(e) => {
        const parsed = parseList(e.target.value, def.itemType);
        if (typeof parsed === "string") {
          setDraft({ text: e.target.value, base: value });
          onError?.(parsed);
          return;
        }
        onError?.(null);
        setDraft({ text: e.target.value, base: parsed });
        onChange(parsed);
      }}
    />
  );
};
