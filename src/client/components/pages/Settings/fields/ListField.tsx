import React from "react";
import { FieldProps, inputClass } from "./types";

const parse = (text: string): unknown[] => {
  const items = text.split("\n").map((s) => s.trim()).filter(Boolean);
  // A list made only of numbers (e.g. indexer ids) round-trips as numbers.
  return items.length > 0 && items.every((s) => Number.isFinite(Number(s)))
    ? items.map(Number)
    : items;
};

/** One item per line. */
export const ListField = ({ id, value, onChange, disabled }: FieldProps) => {
  const [edited, setEdited] = React.useState<string | null>(null);
  const text = edited ?? (Array.isArray(value) ? value.join("\n") : "");
  return (
    <textarea
      id={id}
      rows={3}
      className={inputClass}
      value={text}
      disabled={disabled}
      onChange={(e) => {
        setEdited(e.target.value);
        onChange(parse(e.target.value));
      }}
    />
  );
};
