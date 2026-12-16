import type { MarkedOption } from "../../../ui/forms";

/**
 * One action in the ComicDetail Actions menu. Match actions carry their metadata `source`, shown as the source's logo
 * (`SourceMark`) beside the visible text; the others carry a Solar bold-duotone glyph. Rendered by `formatMarkedOption`.
 */
export type ActionOption = MarkedOption;

export const actionOptions: ActionOption[] = [
  { value: "match-on-comic-vine", label: "Match on ComicVine", source: "comicvine" },
  { value: "match-on-metron", label: "Match on Metron", source: "metron" },
  { value: "match-on-gcd", label: "Match on GCD", source: "gcd" },
  { value: "edit-metdata", label: "Edit Metadata", icon: "icon-[solar--pen-2-bold-duotone]" },
  { value: "delete-comic", label: "Delete Comic", icon: "icon-[solar--trash-bin-trash-bold-duotone]" },
];
