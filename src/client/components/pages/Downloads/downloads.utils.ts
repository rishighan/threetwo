/**
 * Downloads page helpers: how one core `Download` is labelled, toned and formatted, and which controls it offers. Pure, no React.
 */
import type { PillTone } from "../../ui/primitives";
import type { SourceMarkKey } from "../../ui/primitives/SourceMark";
import { KIND } from "../../ui/primitives/SearchResultCard";
import { DownloadAction, DownloadStatus, type DownloadClient, type DownloadsQuery } from "../../../graphql/generated";

export type DownloadItem = DownloadsQuery["downloads"][number];

/** Milliseconds between refreshes of the list. */
export const POLL_MS = 5000;

export const STATUS: Record<DownloadStatus, { label: string; tone: PillTone }> = {
  QUEUED: { label: "Queued", tone: "neutral" },
  DOWNLOADING: { label: "Downloading", tone: "info" },
  PAUSED: { label: "Paused", tone: "warning" },
  COMPLETED: { label: "Completed", tone: "success" },
  FAILED: { label: "Failed", tone: "danger" },
  UNKNOWN: { label: "Unknown", tone: "neutral" },
};

export const CLIENT: Record<DownloadClient, { label: string; icon: string }> = {
  TORRENT: { label: "Torrent", icon: "icon-[solar--magnet-bold-duotone]" },
  DCPP: { label: "DC++", icon: "icon-[solar--users-group-rounded-bold-duotone]" },
};

/** The want's kind as the Wanted page shows it (issue / trade / series glyphs from the search card, plus arc). */
export const KIND_BADGE: Record<string, { label: string; icon: string }> = {
  ...KIND,
  arc: { label: "Arc", icon: "icon-[solar--routing-2-bold-duotone]" },
};

export const ACTION: Record<DownloadAction, { label: string; verb: string; icon: string }> = {
  PAUSE: { label: "Pause", verb: "pause", icon: "icon-[solar--pause-bold-duotone]" },
  RESUME: { label: "Resume", verb: "resume", icon: "icon-[solar--play-bold-duotone]" },
  DELETE: { label: "Delete", verb: "delete", icon: "icon-[solar--trash-bin-trash-bold-duotone]" },
};

/** The controls core allows for this download, in button order. */
export const actionsFor = (d: Pick<DownloadItem, "canPause" | "canResume" | "canDelete">): DownloadAction[] =>
  [
    d.canPause && DownloadAction.Pause,
    d.canResume && DownloadAction.Resume,
    d.canDelete && DownloadAction.Delete,
  ].filter((a): a is DownloadAction => Boolean(a));

const SOURCES = ["comicvine", "metron", "gcd", "locg"] as const;
/** The want's source as a SourceMark key; anything else (or none) shows no mark. */
export const sourceKey = (source?: string | null): SourceMarkKey | undefined => SOURCES.find((s) => s === source);

/** 0..1 as a whole percent, clamped. */
export const percent = (progress: number) => Math.round(Math.min(1, Math.max(0, progress)) * 100);

const UNITS = ["B", "kB", "MB", "GB", "TB"];
/** Decimal bytes, one decimal under 10 ("1.5 GB", "120 MB"); undefined when unknown. */
export const formatBytes = (n?: number | null) => {
  if (n == null || n < 0) return undefined;
  const i = n === 0 ? 0 : Math.min(UNITS.length - 1, Math.floor(Math.log10(n) / 3));
  const v = n / 1000 ** i;
  return `${v < 10 && i > 0 ? v.toFixed(1) : Math.round(v)} ${UNITS[i]}`;
};

/** "2.1 MB/s"; undefined when not moving. */
export const formatSpeed = (bytesPerSecond?: number | null) => (bytesPerSecond ? `${formatBytes(bytesPerSecond)}/s` : undefined);

/** "45 s left", "3 min left", "2 h 5 min left", "3 d left"; undefined when unknown. */
export const formatEta = (seconds?: number | null) => {
  if (seconds == null || seconds < 0) return undefined;
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  const left = seconds < 60 ? `${seconds} s` : h === 0 ? `${m} min` : h < 24 ? `${h} h ${m} min` : `${Math.round(h / 24)} d`;
  return `${left} left`;
};

/** "120 MB of 300 MB · 2.1 MB/s · 3 min left", skipping what is unknown. */
export const downloadFacts = (d: Pick<DownloadItem, "size" | "downloaded" | "speed" | "eta" | "status">) => {
  const size = formatBytes(d.size);
  const done = formatBytes(d.downloaded);
  const moving = d.status === DownloadStatus.Downloading;
  return [done && size ? `${done} of ${size}` : size, moving && formatSpeed(d.speed), moving && formatEta(d.eta)]
    .filter(Boolean)
    .join(" · ");
};
