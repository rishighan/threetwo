import React, { ReactElement } from "react";
import Select, { SingleValue } from "react-select";
import { ActionOption } from "./actionMenuConfig";
import { formatMarkedOption, multiSelectClassNames, multiSelectComponents } from "../../../ui/forms";
import { Icon } from "../../../ui/primitives";

interface MenuConfiguration {
  filteredActionOptions: ActionOption[];
  handleActionSelection: (action: SingleValue<ActionOption>) => void;
}

interface MenuProps {
  data?: unknown;
  handlers?: {
    setSlidingPanelContentId: (id: string) => void;
    setVisible: (visible: boolean) => void;
  };
  configuration: MenuConfiguration;
}

/**
 * The ComicDetail Actions menu: a single-value react-select on the approved MultiSelect recipe at the Input / Button md size
 * (38px trigger, text-sm, 20px glyphs), `w-64` wide, with compact option rows (`py-1.5`) and a menu at least as wide as the
 * trigger that scrolls past `maxMenuHeight`. Match actions show their source's logo (SourceMark) beside the text.
 */
export const Menu = (props: MenuProps): ReactElement => {
  const {
    filteredActionOptions,
    handleActionSelection,
  } = props.configuration;

  return (
    <Select<ActionOption, false>
      placeholder={
        <span className="inline-flex items-center gap-2 text-sm">
          <Icon icon="icon-[solar--cursor-bold-duotone]" size="md" />
          <span>Select an action</span>
        </span>
      }
      unstyled
      className="w-64"
      classNames={multiSelectClassNames<ActionOption, false>(false, { compact: true })}
      components={multiSelectComponents}
      formatOptionLabel={formatMarkedOption}
      maxMenuHeight={288}
      name="actions"
      aria-label="Actions"
      isSearchable={false}
      options={filteredActionOptions}
      onChange={handleActionSelection}
    />
  );
};

export default Menu;
