/**
 * Downloads page: every download of qBittorrent and AirDC++ (core GraphQL `downloads`, refreshed every 5 seconds), each with
 * its comic, kind, source, client and status, and the Pause / Resume / Delete controls core allows (`controlDownload`).
 */
import React, { ReactElement, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Alert, Badge, Button, EmptyState, IconButton, PageHeader, Pill, Skeleton, SourceMark } from "../../ui/primitives";
import { Checkbox } from "../../ui/forms";
import { surface, text } from "../../ui/foundations";
import { DownloadAction, DownloadClient, DownloadStatus, useControlDownloadMutation, useDownloadsQuery } from "../../../graphql/generated";
import { ACTION, CLIENT, KIND_BADGE, POLL_MS, STATUS, actionsFor, downloadFacts, percent, sourceKey, type DownloadItem } from "./downloads.utils";

/** Minimal local bar: the library's Progress is still PROPOSED (ui/APPROVED.md). Neutral slate, no status colour. */
const ProgressBar = ({ value, label }: { value: number; label: string }) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuenow={value}
    aria-valuemin={0}
    aria-valuemax={100}
    className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
  >
    <div className="h-full rounded-full bg-slate-700 dark:bg-slate-300" style={{ width: `${value}%` }} />
  </div>
);

const DownloadRow = ({ d }: { d: DownloadItem }) => {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [deleteFiles, setDeleteFiles] = useState(false);
  const control = useControlDownloadMutation({
    onSettled: () => queryClient.invalidateQueries({ queryKey: useDownloadsQuery.getKey() }),
  });
  const run = (action: DownloadAction) => {
    setConfirming(false);
    control.mutate({ id: d.id, action, deleteFiles: action === DownloadAction.Delete && deleteFiles });
  };
  const status = STATUS[d.status] ?? STATUS.UNKNOWN;
  const client = CLIENT[d.client];
  const kind = d.kind ? KIND_BADGE[d.kind] : undefined;
  const source = sourceKey(d.source);
  const done = percent(d.progress);
  const facts = downloadFacts(d);
  const failed = control.isError && control.variables ? ACTION[control.variables.action] : undefined;

  return (
    <li className="flex flex-col gap-2 py-4">
      <div className="flex items-start gap-3">
        <p className={`min-w-0 flex-1 break-words font-medium ${text.primary}`}>{d.name}</p>
        <div className="flex shrink-0 gap-1">
          {actionsFor(d).map((a) => (
            <IconButton
              key={a}
              icon={ACTION[a].icon}
              label={ACTION[a].label}
              disabled={control.isPending}
              aria-expanded={a === DownloadAction.Delete ? confirming : undefined}
              onClick={() => (a === DownloadAction.Delete ? setConfirming(!confirming) : run(a))}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Pill tone={status.tone} pulse={d.status === DownloadStatus.Downloading}>{status.label}</Pill>
        {client && <Badge size="sm" icon={client.icon}>{client.label}</Badge>}
        {kind && <Badge size="sm" icon={kind.icon}>{kind.label}</Badge>}
        {source && <SourceMark source={source} size="xs" />}
        {d.comicId ? (
          <Link to={`/comic/details/${d.comicId}`} className={`text-sm underline ${text.secondary}`}>{d.comicTitle ?? "Open comic"}</Link>
        ) : (
          d.comicTitle && <span className={`text-sm ${text.secondary}`}>{d.comicTitle}</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <ProgressBar value={done} label={`${d.name} progress`} />
        <span className={`text-xs tabular-nums ${text.muted}`}>{[`${done}%`, facts].filter(Boolean).join(" · ")}</span>
      </div>

      {confirming && (
        <div role="group" aria-label={`Delete ${d.name}`} className="flex flex-wrap items-center gap-3">
          <span className={`text-sm ${text.secondary}`}>Delete this download?</span>
          {d.client === DownloadClient.Torrent && (
            <Checkbox label="Also delete files" checked={deleteFiles} onChange={(e) => setDeleteFiles(e.target.checked)} />
          )}
          <Button size="sm" variant="danger" onClick={() => run(DownloadAction.Delete)}>Delete</Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>Cancel</Button>
        </div>
      )}

      {failed && <Alert tone="danger">Could not {failed.verb} this download. Try again.</Alert>}
    </li>
  );
};

const LoadingRows = () => (
  <div aria-busy="true" aria-label="Loading downloads" className="flex flex-col gap-6">
    {[0, 1, 2].map((i) => (
      <div key={i} className="flex flex-col gap-2">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-1.5 w-full max-w-xs" />
      </div>
    ))}
  </div>
);

export const Downloads = (): ReactElement => {
  const { data, isLoading, isError } = useDownloadsQuery(undefined, { refetchInterval: POLL_MS });
  const downloads = data?.downloads ?? [];

  return (
    <div>
      <header className={surface.band}>
        <div className="mx-auto max-w-screen-xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
          <PageHeader title="Downloads" subtitle="Every download across DC++ and torrents, refreshed every 5 seconds." />
        </div>
      </header>

      <div className="mx-auto flex max-w-screen-xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {isError && <Alert tone="danger" title="Could not load downloads">Core did not answer. The list retries every 5 seconds.</Alert>}
        {isLoading && <LoadingRows />}
        {!isLoading && !isError && downloads.length === 0 && (
          <EmptyState icon="icon-[solar--download-minimalistic-bold-duotone]" title="No downloads" message="Downloads started from Wanted or Search show here." />
        )}
        {downloads.length > 0 && (
          <ul aria-label="Downloads" className="divide-y divide-slate-200 dark:divide-slate-500">
            {downloads.map((d) => <DownloadRow key={d.id} d={d} />)}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Downloads;
