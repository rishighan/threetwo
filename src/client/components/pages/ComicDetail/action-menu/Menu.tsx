import React, { ReactElement } from "react";
import Select, { StylesConfig, SingleValue } from "react-select";
import { ActionOption } from "../actionMenuConfig";
import { Icon } from "../../../ui/primitives";

interface MenuConfiguration {
  filteredActionOptions: ActionOption[];
  customStyles: StylesConfig<ActionOption, false>;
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

export const Menu = (props: MenuProps): ReactElement => {
  const {
    filteredActionOptions,
    customStyles,
    handleActionSelection,
  } = props.configuration;

  return (
    <Select<ActionOption, false>
      placeholder={
        <span className="inline-flex flex-row items-center gap-2 pt-1">
          <Icon icon="icon-[solar--cursor-bold-duotone]" size="lg" />
          <div>Select An Action</div>
        </span>
      }
      styles={customStyles}
      name="actions"
      aria-label="Actions"
      isSearchable={false}
      options={filteredActionOptions}
      onChange={handleActionSelection}
    />
  );
};

export default Menu;
