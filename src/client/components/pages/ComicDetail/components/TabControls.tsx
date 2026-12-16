import React, { ReactElement, ReactNode, Suspense, useId, useState } from "react";
import { TabPanel, Tabs } from "../../../ui/primitives";

interface TabItem {
  id: number;
  name: string;
  /** Full literal Iconify class (Solar bold-duotone) shown before the name. */
  icon?: string;
  /** Count chip after the name (Downloads). */
  count?: number;
  content: ReactNode;
  shouldShow?: boolean;
}

interface TabControlsProps {
  filteredTabs: TabItem[];
  activeTab?: number;
  setActiveTab?: (id: number) => void;
}

/**
 * ComicDetail's tab bar: the approved `Tabs` (TabsNav) with one `TabPanel` per tab. Activation is manual (arrow keys move focus,
 * Enter / Space / click selects) because showing DC++ or Torrent Search starts work. Only the selected panel's content is
 * rendered (lazy panels load when first shown, inside Suspense). Active state is controlled by the parent when it passes
 * `activeTab` / `setActiveTab` (e.g. back to Metadata after a match is applied), else kept here, starting on the first tab.
 */
export const TabControls = (props: TabControlsProps): ReactElement => {
  const { filteredTabs, activeTab, setActiveTab } = props;
  const [active, setActive] = useState(filteredTabs[0].id);
  const prefix = `comic-detail-${useId()}`;

  // Use controlled state if provided, otherwise use internal state
  const currentActive = activeTab !== undefined ? activeTab : active;
  const handleSetActive = (id: number) => {
    if (setActiveTab) {
      setActiveTab(id);
    } else {
      setActive(id);
    }
  };

  return (
    <>
      <div className="hidden sm:block mt-7 mb-3">
        <Tabs
          label="Comic sections"
          panelIdPrefix={prefix}
          activation="manual"
          active={String(currentActive)}
          onChange={(id) => handleSetActive(Number(id))}
          tabs={filteredTabs.map(({ id, name, icon, count }) => ({ id: String(id), label: name, icon, count }))}
        />
      </div>
      <Suspense fallback={null}>
        {filteredTabs.map(({ id, content }: TabItem) => (
          <TabPanel key={id} id={String(id)} panelIdPrefix={prefix} selected={currentActive === id}>
            {currentActive === id ? content : null}
          </TabPanel>
        ))}
      </Suspense>
    </>
  );
};

export default TabControls;
