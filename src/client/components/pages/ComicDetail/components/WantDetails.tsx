import React, { ReactElement } from "react";
import { EmptyState, Badge, Pill, PublisherLogo, SectionHeading, SourceMark, type SourceMarkKey } from "../../../ui/primitives";
import { labelValue } from "../../../ui/foundations";
import { displayIssueNumber } from "../../../../shared/utils/metadata.utils";
import { STATE_TONE, wantTitle, wantedState, type WantDoc } from "../../WantedComics/wanted";

type Value = { value?: string | null } | null;

export interface WantComic extends Omit<WantDoc, "canonicalMetadata" | "sourcedMetadata"> {
  canonicalMetadata?: { title?: Value; series?: Value; publisher?: Value; coverDate?: Value; issueNumber?: Value } | null;
  sourcedMetadata?: {
    comicvine?: { name?: string; volume?: { name?: string }; publisher?: { name?: string } };
    locg?: { id?: string | null; name?: string | null } | null;
  };
}

/** What a want says about itself: canonical metadata first, then the want and its source record. */
export const wantFacts = (comic: WantComic) => {
  const c = comic.canonicalMetadata ?? {};
  const cv = comic.sourcedMetadata?.comicvine;
  return {
    title: c.title?.value ?? cv?.name ?? wantTitle(comic as WantDoc),
    issueNumber: displayIssueNumber(comic),
    series: c.series?.value ?? comic.wanted?.volume?.name ?? cv?.volume?.name,
    publisher: c.publisher?.value ?? cv?.publisher?.name,
    coverDate: c.coverDate?.value ?? comic.wanted?.issue?.coverDate,
  };
};

/** A want whose file is not imported yet, shown where RawFileDetails shows an imported file. */
export const WantDetails = ({ comic }: { comic: WantComic }): ReactElement => {
  const { title, issueNumber, series, publisher, coverDate } = wantFacts(comic);
  const state = wantedState(comic as WantDoc);
  const rows = [["Series", series], ["Cover date", coverDate]].filter(([, v]) => v);
  return (
    <div className="ml-5 flex max-w-2xl flex-col gap-4 px-4 sm:px-6">
      <SectionHeading>{title}</SectionHeading>
      <div className="flex flex-wrap items-center gap-2">
        {issueNumber && <Badge icon="icon-[solar--hashtag-bold-duotone]" glyph="sm">{issueNumber}</Badge>}
        <Pill tone={STATE_TONE[state]} pulse={state === "Downloading"}>{state}</Pill>
        {comic.wanted?.source && <SourceMark source={comic.wanted.source as SourceMarkKey} />}
        {publisher && <PublisherLogo name={publisher} />}
      </div>
      {rows.length > 0 && (
        <dl className="flex flex-col gap-1">
          {rows.map(([label, value]) => (
            <div key={label} className={labelValue.row}>
              <dt className={labelValue.label}>{label}</dt>
              <dd className={labelValue.value}>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <EmptyState
        icon="icon-[solar--file-bold-duotone]"
        title="No file imported yet"
        message="Search for it from the DC++ Search and Torrent Search tabs below."
      />
    </div>
  );
};
