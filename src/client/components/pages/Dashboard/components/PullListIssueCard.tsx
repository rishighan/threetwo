/**
 * One pull-list card per issue: the base cover, with its variant covers folded under a "+N variants" toggle.
 * Composed from approved parts only (Badge, Button, Icon, PublisherLogo) and the existing Carda card.
 * Payloads without `variants` (older core/metadata) render the plain card with no toggle.
 */
import React, { ReactElement, useId, useState } from "react";
import { Badge, Button, Icon, PublisherLogo } from "../../../ui/primitives";
import Card from "../../../ui/data-display/Carda";
import type { GetWeeklyPullListQuery } from "../../../../graphql/generated";

export type PullListIssue = GetWeeklyPullListQuery["getWeeklyPullList"]["result"][number];
export type PullListVariant = NonNullable<PullListIssue["variants"]>[number];

const ellipsize = (str: string, max: number): string => (str.length > max ? `${str.slice(0, max - 1).trimEnd()}…` : str);

const LOCG_ORIGIN = "https://leagueofcomicgeeks.com";

/** LoCG links arrive site-relative (`/comic/123/slug`); make them absolute. */
export const resolveLocgUrl = (url?: string | null): string | undefined =>
  url ? (url.startsWith("/") ? `${LOCG_ORIGIN}${url}` : url) : undefined;

const KIND_LABEL: Record<string, string> = {
  cover: "Cover",
  incentive: "Incentive",
  virgin: "Virgin",
  foil: "Foil",
  newsstand: "Newsstand",
  reprint: "Reprint",
  other: "Variant",
};

/** Label for a variant: low-confidence ones are flagged as only possibly a variant. */
export const variantTitle = (v: PullListVariant): string =>
  v.variantConfidence === "low" ? "Possible variant" : v.variantLabel || v.name || "Variant";

const variantBadgeText = (v: PullListVariant): string =>
  v.incentiveRatio || KIND_LABEL[v.variantKind ?? ""] || "Variant";

const linkClass =
  "rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:focus-visible:ring-slate-300";

const VariantStrip = ({ id, open, variants }: { id: string; open: boolean; variants: PullListVariant[] }): ReactElement => (
  <ul id={id} hidden={!open} aria-label="Variant covers" className="mb-2 grid grid-cols-2 gap-2 [&[hidden]]:hidden">
    {variants.map((v, i) => {
      const title = variantTitle(v);
      const href = resolveLocgUrl(v.url);
      const cover = v.cover ? (
        <img src={v.cover} alt={title} loading="lazy" className="w-full rounded-md object-cover" />
      ) : (
        <div className="h-24 w-full rounded-md bg-slate-100 dark:bg-slate-600" />
      );
      return (
        <li key={v.variantId ?? `${v.url ?? v.name}-${i}`} className="flex min-w-0 flex-col gap-1">
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass} title={v.variantLabel ?? undefined}>
              {cover}
            </a>
          ) : (
            cover
          )}
          <span className="text-xs leading-tight text-slate-700 dark:text-white" title={v.variantLabel ?? undefined}>
            {ellipsize(title, 32)}
          </span>
          <span>
            <Badge size="sm" tone="neutral">
              {variantBadgeText(v)}
            </Badge>
          </span>
        </li>
      );
    })}
  </ul>
);

export const PullListIssueCard = ({ issue, onWant }: { issue: PullListIssue; onWant: (issue: PullListIssue) => void }): ReactElement => {
  const [open, setOpen] = useState(false);
  const stripId = useId();
  const variants = (issue.variants ?? []).filter(Boolean);
  const count = variants.length > 0 ? variants.length : 0;
  const issueHref = resolveLocgUrl(issue.url);
  const name = ellipsize(issue.name || "Unknown", 25);

  return (
    <Card
      orientation={"vertical-2"}
      imageUrl={issue.cover || undefined}
      hasDetails
      title={
        issueHref ? (
          <a href={issueHref} target="_blank" rel="noopener noreferrer" className={`${linkClass} hover:underline`}>
            {name}
          </a>
        ) : (
          name
        )
      }
    >
      <div className="px-1">
        <div className="mb-2">
          {issue.publisher && (
            <PublisherLogo name={issue.publisher} size="sm" colorClassName="text-slate-900 dark:text-white" />
          )}
        </div>
        {count > 0 && (
          <>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={stripId}
              onClick={() => setOpen((o) => !o)}
              className={`mb-2 flex items-center gap-1 ${linkClass}`}
            >
              <Badge icon="icon-[solar--layers-bold-duotone]" tone="neutral">
                +{count} {count === 1 ? "variant" : "variants"}
              </Badge>
              <Icon
                icon={open ? "icon-[solar--alt-arrow-up-bold-duotone]" : "icon-[solar--alt-arrow-down-bold-duotone]"}
                size="sm"
                className="text-slate-700 dark:text-white"
              />
            </button>
            <VariantStrip id={stripId} open={open} variants={variants as PullListVariant[]} />
          </>
        )}
        <div className="flex flex-row justify-end">
          <Button
            variant="primary"
            size="sm"
            icon="icon-[solar--add-square-bold-duotone]"
            className="mb-2"
            onClick={() => onWant(issue)}
          >
            Want
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default PullListIssueCard;
