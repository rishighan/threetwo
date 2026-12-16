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
 * (38px trigger, text-sm, 20px glyphs), as wide as its widest option (see below), with compact option rows (`py-1.5`) and a menu at least as wide as the
 * trigger that scrolls past `maxMenuHeight`. Match actions show their source's logo (SourceMark) beside the text.
 *
 * Width: the select sits in a one-cell `inline-grid` with an invisible, `aria-hidden`, zero-height "sizer" that renders the
 * placeholder and every option row (the same `formatMarkedOption` markup, logo included) plus the control's padding and chevron.
 * The cell is as wide as the widest of them, so the trigger fits its widest option and neither the placeholder nor the chosen value
 * clips, whatever the labels or fonts; no hard-coded width or `ch` estimate.
 */
const Placeholder = (): ReactElement => (
  <span className="inline-flex items-center gap-2 text-sm">
    <Icon icon="icon-[solar--cursor-bold-duotone]" size="md" />
    <span>Select an action</span>
  </span>
);

export const Menu = (props: MenuProps): ReactElement => {
  const {
    filteredActionOptions,
    handleActionSelection,
  } = props.configuration;

  return (
    <div className="inline-grid max-w-full" data-testid="actions-select">
      {/* sizer: widest of the placeholder and the option rows + the compact trigger's own overhead: left 13px (border, px-1, value pl-2) -> pl-3.5 (14px),
          right 37px (border, px-1, value pr-1, chevron pl-1 + 16px + pr-2) -> pr-10 (40px). An option row is content + pl-3 + pr-2 (20px), always
          inside that overhead, so the menu (min-w-full = trigger width) never clips a row. */}
      <div aria-hidden="true" className="invisible col-start-1 row-start-1 flex h-0 flex-col overflow-hidden whitespace-nowrap pl-3.5 pr-10" data-actions-sizer>
        <Placeholder />
        {filteredActionOptions.map((o) => (
          <div key={o.value}>{formatMarkedOption(o)}</div>
        ))}
      </div>
    <Select<ActionOption, false>
      placeholder={<Placeholder />}
      unstyled
      className="col-start-1 row-start-1 min-w-0"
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
    </div>
  );
};

export default Menu;
