import React, { ReactElement, Suspense, useState } from "react";
import { isNil } from "lodash";
import { Icon } from "../../../ui/primitives";

interface TabItem {
  id: number;
  name: string;
  icon: React.ReactNode;
  content: React.ReactNode;
  shouldShow?: boolean;
}

interface TabControlsProps {
  filteredTabs: TabItem[];
  downloadCount: number;
  activeTab?: number;
  setActiveTab?: (id: number) => void;
}

export const TabControls = (props: TabControlsProps): ReactElement => {
  const { filteredTabs, downloadCount, activeTab, setActiveTab } = props;
  const [active, setActive] = useState(filteredTabs[0].id);
  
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
      <div className="hidden sm:block mt-7 mb-3 w-fit">
        <div className="border-b border-slate-200">
          <nav className="flex gap-6" aria-label="Tabs">
            {filteredTabs.map(({ id, name, icon }: TabItem) => (
              <a
                key={id}
                className={`inline-flex shrink-0 items-center gap-2 px-1 py-1 font-medium text-slate-500 dark:text-slate-400 hover:border-slate-300 hover:border-b hover:dark:text-slate-200 ${
                  currentActive === id
                    ? "border-b border-cyan-50 dark:text-slate-200"
                    : "border-b border-transparent"
                }`}
                aria-current="page"
                onClick={() => handleSetActive(id)}
              >
                {/* Downloads tab and count badge */}
                <>
                  {id === 6 && !isNil(downloadCount) ? (
                    <span className="inline-flex flex-row">
                      {/* download count */}
                      <span className="inline-flex mx-2 items-center bg-slate-200 text-slate-800 text-xs font-medium px-2 rounded-md dark:text-slate-900 dark:bg-orange-400">
                        <span className="text-slate-500 dark:text-slate-900">
                          {icon}
                        </span>
                      </span>
                      <Icon icon="icon-[solar--download-bold-duotone]" className="text-slate-500 dark:text-slate-300" />
                    </span>
                  ) : (
                    <span className="w-5 h-5">{icon}</span>
                  )}
                  {name}
                </>
              </a>
            ))}
          </nav>
        </div>
      </div>
      <Suspense fallback={null}>
        {filteredTabs.map(({ id, content }: TabItem) => (
          <React.Fragment key={id}>
            {currentActive === id ? content : null}
          </React.Fragment>
        ))}
      </Suspense>
    </>
  );
};

export default TabControls;
