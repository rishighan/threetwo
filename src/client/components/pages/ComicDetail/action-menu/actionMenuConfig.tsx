import React from "react";
import { Icon } from "../../../ui/primitives";

export interface ActionOption {
  value: string;
  label: React.ReactElement;
}

export const CVMatchLabel = (
  <span className="inline-flex flex-row items-center gap-2">
    <Icon icon="icon-[solar--magic-stick-3-bold-duotone]" size="lg" />
    <div>Match on ComicVine</div>
  </span>
);

export const MetronMatchLabel = (
  <span className="inline-flex flex-row items-center gap-2">
    <Icon icon="icon-[solar--magic-stick-3-bold-duotone]" size="lg" />
    <div>Match on Metron</div>
  </span>
);

export const GCDMatchLabel = (
  <span className="inline-flex flex-row items-center gap-2">
    <Icon icon="icon-[solar--magic-stick-3-bold-duotone]" size="lg" />
    <div>Match on GCD</div>
  </span>
);

export const editLabel = (
  <span className="inline-flex flex-row items-center gap-2">
    <Icon icon="icon-[solar--pen-2-bold-duotone]" size="lg" />
    <div>Edit Metadata</div>
  </span>
);

export const deleteLabel = (
  <span className="inline-flex flex-row items-center gap-2">
    <Icon icon="icon-[solar--trash-bin-trash-bold-duotone]" size="lg" />
    <div>Delete Comic</div>
  </span>
);

export const actionOptions: ActionOption[] = [
  { value: "match-on-comic-vine", label: CVMatchLabel },
  { value: "match-on-metron", label: MetronMatchLabel },
  { value: "match-on-gcd", label: GCDMatchLabel },
  { value: "edit-metdata", label: editLabel },
  { value: "delete-comic", label: deleteLabel },
];
