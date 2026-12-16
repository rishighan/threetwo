import React, { ReactElement } from "react";
import ellipsize from "ellipsize";
import prettyBytes from "pretty-bytes";
import { Card } from "./Carda";
import { convert } from "html-to-text";
import { determineCoverFile } from "../../../shared/utils/metadata.utils";
import { isUndefined } from "lodash";
import { Badge, Icon } from "../primitives";
import { labelValue } from "../foundations";

/**
 * Props for the {@link MetadataPanel} component.
 */
interface IMetadatPanelProps {
  /** Comic book record containing `rawFileDetails`, `inferredMetadata`, and `sourcedMetadata`. */
  data: any;
  /** Reserved for future use. */
  value?: any;
  /** Reserved for future use. */
  children?: any;
  /** Inline styles forwarded to the cover image. */
  imageStyle?: any;
  /** Inline styles forwarded to the title element (ComicVine panel only). */
  titleStyle?: any;
  /** Inline styles forwarded to the tags area. */
  tagsStyle?: any;
  /** Inline styles forwarded to the outer container. */
  containerStyle?: any;
  /** When `true`, renders a "missing file" visual state and warning icon. Defaults to `false`. */
  isMissing?: boolean;
}

/**
 * Displays a comic book's cover art alongside a contextual metadata panel.
 *
 * The panel content adapts based on the available metadata source:
 * - **`rawFileDetails`** — file-level info (name, series, issue number, MIME type, size).
 * - **`comicvine`** — enriched data from the ComicVine API (volume, description, year).
 * - **`locg`** — data from League of Comic Geeks (description, price, pulls, rating).
 *
 * The active panel is determined by {@link determineCoverFile}, which resolves
 * the best available cover and returns an `objectReference` key.
 *
 * @param props - See {@link IMetadatPanelProps}.
 * @returns A flex container with a cover card on the left and the metadata panel on the right.
 *
 * @example
 * ```tsx
 * <MetadataPanel data={comicRecord} isMissing={false} />
 * ```
 */
export const MetadataPanel = (props: IMetadatPanelProps): ReactElement => {
  const { isMissing = false } = props;
  const { rawFileDetails, inferredMetadata, sourcedMetadata: { comicvine, locg } } = props.data;
  const { issueName, url, objectReference } = determineCoverFile({ comicvine, locg, rawFileDetails });

  const panels: Record<string, () => ReactElement | false> = {
    rawFileDetails: () => (
      <dl className={`${isMissing ? "bg-card-missing dark:bg-card-missing" : "bg-card-imported dark:bg-card-imported"} dark:text-slate-800 p-2 sm:p-3 rounded-lg`}>
        <dt className="flex items-center gap-2">
          <p className="text-sm sm:text-lg">{issueName}</p>
        </dt>
        <dd className="text-xs sm:text-sm">
          is a part of{" "}
          <span className="underline">
            {inferredMetadata.issue.name}
            <Icon icon="icon-[solar--arrow-right-up-linear]" size="inline" />
          </span>
        </dd>
        {inferredMetadata.issue.number && (
          <dd className="my-2">
            <Badge icon="icon-[solar--hashtag-bold-duotone]" glyph="sm">{inferredMetadata.issue.number}</Badge>
          </dd>
        )}
        <dd className="flex flex-row flex-wrap gap-1 sm:gap-2 w-full sm:w-max">
          {rawFileDetails.mimeType && <Badge icon="icon-[solar--zip-file-bold-duotone]">{rawFileDetails.mimeType}</Badge>}
          {rawFileDetails.fileSize != null && <Badge icon="icon-[solar--database-bold-duotone]">{prettyBytes(rawFileDetails.fileSize)}</Badge>}
          {isMissing && (
            <span className="pr-2 pt-1" title="File backing this comic is missing">
              <Icon icon="icon-[solar--file-corrupted-bold-duotone]" label="File missing" className="text-red-600" />
            </span>
          )}
          {rawFileDetails.archive?.uncompressed && (
            <Badge icon="icon-[solar--bookmark-bold-duotone]" label="Uncompressed archive" />
          )}
        </dd>
      </dl>
    ),

    comicvine: () =>
      !isUndefined(comicvine) &&
      !isUndefined(comicvine.volumeInformation) && (
        <dl>
          <dt>
            <h6 className="name mb-1" style={props.titleStyle}>
              {ellipsize(issueName, 18)}
            </h6>
          </dt>
          <dd>
            <span>
              Is a part of{" "}
              <span>{comicvine.volumeInformation.name}</span>
            </span>
          </dd>
          <dd>
            <span>
              {ellipsize(convert(comicvine.description, { baseElements: { selectors: ["p"] } }), 120)}
            </span>
          </dd>
          <dd className="mt-2">
            <span className="my-3 mx-2">{comicvine.volumeInformation.start_year}</span>
            {comicvine.volumeInformation.count_of_issues} ComicVine ID {comicvine.id}
          </dd>
        </dl>
      ),

    locg: () => (
      <dl>
        <dt>
          <h6 className="name mb-1">{ellipsize(issueName, 28)}</h6>
        </dt>
        <dd>
          <span>{ellipsize(locg.description, 120)}</span>
        </dd>
        <dd className="mt-2">
          <div className="field">
            <div className="control">
              <span className="flex flex-wrap items-center gap-1.5">
                <Badge size="sm" icon="icon-[solar--tag-price-bold-duotone]">{locg.price}</Badge>
                <Badge size="sm" icon="icon-[solar--users-group-rounded-bold-duotone]">{locg.pulls}</Badge>
              </span>
            </div>
            <div className="control">
              <dl className={labelValue.row}>
                <dt className={labelValue.label}>Rating</dt>
                <dd className={labelValue.value}>{locg.rating}</dd>
              </dl>
            </div>
          </div>
        </dd>
      </dl>
    ),
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:gap-5 my-3">
      <div className="w-32 sm:w-56 lg:w-52 shrink-0">
        <Card imageUrl={url} orientation="cover-only" hasDetails={false} imageStyle={props.imageStyle} />
      </div>
      <div className="flex-1">{panels[objectReference]?.()}</div>
    </div>
  );
};

export default MetadataPanel;
