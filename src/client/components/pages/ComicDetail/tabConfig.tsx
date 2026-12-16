import React, { lazy } from "react";
import { isNil, isEmpty } from "lodash";
import type { TabConfig, TabConfigParams } from "../../../types";

const VolumeInformation = lazy(() => import("./tabs/VolumeInformation").then(m => ({ default: m.VolumeInformation })));
const ArchiveOperations = lazy(() => import("./tabs/ArchiveOperations").then(m => ({ default: m.ArchiveOperations })));
const AcquisitionPanel = lazy(() => import("./acquisition/AcquisitionPanel"));
const TorrentSearchPanel = lazy(() => import("./acquisition/TorrentSearchPanel"));
const DownloadsPanel = lazy(() => import("./acquisition/DownloadsPanel"));

export const createTabConfig = ({
  data,
  hasAnyMetadata,
  areRawFileDetailsAvailable,
  airDCPPQuery,
  comicObjectId,
  userSettings,
  issueName,
  acquisition,
  onReconcileMetadata,
}: TabConfigParams): TabConfig[] => {
  return [
    {
      id: 1,
      name: "Metadata",
      icon: "icon-[solar--book-2-bold-duotone]",
      content: hasAnyMetadata ? (
        <VolumeInformation data={data} onReconcile={onReconcileMetadata} />
      ) : null,
      shouldShow: hasAnyMetadata,
    },
    {
      id: 3,
      icon: "icon-[solar--winrar-bold-duotone]",
      name: "Archive Operations",
      content: <ArchiveOperations data={data} />,
      shouldShow: areRawFileDetailsAvailable,
    },
    {
      id: 4,
      icon: "icon-[solar--folder-path-connect-bold-duotone]",
      name: "DC++ Search",
      content: (
        <AcquisitionPanel
          query={airDCPPQuery}
          comicObjectId={comicObjectId}
          comicObject={data}
          settings={userSettings}
        />
      ),
      shouldShow: true,
    },
    {
      id: 5,
      icon: "icon-[solar--magnet-bold-duotone]",
      name: "Torrent Search",
      content: <TorrentSearchPanel comicObjectId={comicObjectId} issueName={issueName} />,
      shouldShow: true,
    },
    {
      id: 6,
      name: "Downloads",
      icon: "icon-[solar--download-bold-duotone]",
      // DC++ downloads plus torrents, shown as the tab's count chip
      count:
        (acquisition?.directconnect?.downloads?.length || 0) +
        (acquisition?.torrent?.length || 0),
      content:
        !isNil(data) && !isEmpty(data) ? (
          <DownloadsPanel />
        ) : (
          <div className="column">
            <article className="message">
              <div>
                AirDC++ is not configured. Please configure it in{" "}
                <code>Settings</code>.
              </div>
            </article>
          </div>
        ),
      shouldShow: true,
    },
  ];
};
