/** Join class names, skipping falsy values. Proposed library helper (not approved, not used by app code). */
export const cx = (...parts: (string | false | null | undefined)[]): string => parts.filter(Boolean).join(" ");
