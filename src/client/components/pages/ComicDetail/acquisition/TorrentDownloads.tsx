import React from "react";
import dayjs from "dayjs";
import prettyBytes from "pretty-bytes";
import { Badge } from "../../../ui/primitives";

interface TorrentInfo {
  name: string;
  hash: string;
  added_on: number;
  progress: number;
  downloaded: number;
  uploaded: number;
  trackers_count: number;
  total_size: number;
}

interface TorrentData {
  torrent?: TorrentInfo;
  // Support direct TorrentDetails format from socket events
  infoHash?: string;
  downloadSpeed?: number;
  uploadSpeed?: number;
  name?: string;
}

export interface TorrentDownloadsProps {
  data: TorrentData[];
}

export type { TorrentData };

export const TorrentDownloads = (props: TorrentDownloadsProps) => {
  const { data } = props;
  return (
    <>
      {data.map((item: TorrentData, index: number) => {
        // Support both wrapped format (item.torrent) and direct format
        const torrent: TorrentInfo = item.torrent || {
          name: item.name || 'Unknown',
          hash: item.infoHash || '',
          added_on: 0,
          progress: (item as any).progress || 0,
          downloaded: 0,
          uploaded: 0,
          trackers_count: 0,
          total_size: 0,
        };
        return (
          <dl className="mt-5 dark:text-slate-200 text-slate-600">
            <dt className="text-lg">{torrent.name}</dt>
            <p className="text-sm">{torrent.hash}</p>
            <p className="text-sm">
              Added on {dayjs.unix(torrent.added_on).format("ddd, D MMM, YYYY")}
            </p>

            <p className="flex gap-2 mt-1">
              {torrent.progress > 0 ? (
                <>
                  <progress
                    className="w-80 mt-2 [&::-webkit-progress-bar]:rounded-lg [&::-webkit-progress-value]:rounded-lg [&::-webkit-progress-bar]:bg-slate-300 [&::-webkit-progress-value]:bg-green-400 [&::-moz-progress-bar]:bg-green-400 h-2"
                    value={Math.floor(torrent.progress * 100).toString()}
                    max="100"
                  ></progress>

                  <span>{Math.floor(torrent.progress * 100)}%</span>

                  {/* downloaded/left */}
                  <span className="inline-flex items-center gap-2">
                    <Badge tone="success" icon="icon-[solar--arrow-to-down-left-bold-duotone]">
                      <span className="sr-only">Downloaded: </span>
                      {prettyBytes(torrent.downloaded)}
                    </Badge>
                    {/* uploaded */}
                    <Badge tone="info" icon="icon-[solar--arrow-to-top-left-bold-duotone]">
                      <span className="sr-only">Uploaded: </span>
                      {prettyBytes(torrent.uploaded)}
                    </Badge>
                  </span>
                </>
              ) : null}
            </p>
            <div className="flex gap-4 mt-2">
              {/* Peers */}
              <Badge icon="icon-[solar--station-minimalistic-bold-duotone]"><span className="sr-only">Trackers: </span>{torrent.trackers_count}</Badge>

              {/* Size */}
              <Badge icon="icon-[solar--mirror-right-bold-duotone]">{prettyBytes(torrent.total_size)}</Badge>
            </div>
          </dl>
        );
      })}
    </>
  );
};

export default TorrentDownloads;
