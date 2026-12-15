/** Join class names, skipping falsy values. Shared by the approved primitives and forms. */
export const cx = (...parts: (string | false | null | undefined)[]): string => parts.filter(Boolean).join(" ");
