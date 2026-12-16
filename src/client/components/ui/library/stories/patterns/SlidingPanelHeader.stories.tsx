import type { Meta, StoryObj } from "@storybook/react";
import React, { ReactNode } from "react";
// The same stylesheet the app loads (ComicDetail imports it); it defines the `.slide-pane*` classes reproduced below.
import "react-sliding-pane/dist/react-sliding-pane.css";
import { Alert, Badge, Button, OverlayHeader, SectionHeading, SourceMark, Spinner } from "../../../primitives";
import { CollapsibleSearchForm } from "../../../../pages/ComicDetail/MatchPanel/CollapsibleSearchForm";
import { Field, Input } from "../../../forms";
import { border, slidingPaneSurface, surface, text, type } from "../../../foundations";
import { patternMeta } from "./patternMeta";

const meta: Meta = {
  title: "Patterns/Sliding panel with OverlayHeader",
  tags: ["patterns", "autodocs"],
  ...patternMeta({
    intro:
      "A decision aid, not an app change. The three `react-sliding-pane` panels (ComicDetail side panel: ComicVine / Metron / GCD matches and Edit Metadata; Image Analysis in Archive Operations; Potential Matches in Volume detail) draw the library's own header today. Each story shows BEFORE (the library header as the app draws it) beside AFTER (the approved OverlayHeader, with an OverlayFooter where the panel has actions) with placeholder bodies. Applied (2026-12-16, owner: \"drawer for matches needs some clean up and consistency\"): the ComicDetail ComicVine / Metron / GCD match drawers now use the AFTER anatomy (`MatchPanel/MatchDrawer.tsx`, eyebrow \"Match metadata on [logo]\", title = the issue); Also applied (2026-12-16, owner: \"keep the bands, sliding panels will be consistent throughout\"): Edit Metadata (eyebrow = the comic's title), Image Analysis (eyebrow \"Archive operations\") and Potential Matches in Library (eyebrow \"Volume\") use the same anatomy through `ui/layout/SlidingPaneFrame`; every AFTER below is what the app draws. None of the four has a Save/Cancel action today, so none has a footer; the guard test `slidingPaneHeader.test.ts` fails if a pane lacks an OverlayHeader.",
    useWhen: [
      "Compare the two headers at the real 600px panel width; all panels now use the AFTER anatomy.",
      "BEFORE is the library's real markup and CSS classes (`slide-pane__header`, `__close`, `__title-wrapper`, `__title`, `__content`), not a re-drawing: the Close control is an unnamed chevron on the LEFT, the title is 18px regular weight on a grey `#ebebeb` bar.",
    ],
    dont: [
      "Don't add a footer to a panel with no Save/Cancel action: the Edit Metadata form's submit is a no-op today, so AFTER has no footer until it gains real actions.",
      "Don't read the BEFORE header as the library's grey: since 2026-12-16 every pane goes through `ui/layout/ThemedSlidingPane`, so BEFORE and AFTER share one surface (`foundations.slidingPaneSurface`: page surface, slate-200 / slate-700 border, `text.primary`) and follow the Theme toolbar in the canvas. The pane colour used to follow the OS (`prefers-color-scheme`), which made a light page carry a dark pane.",
    ],
  }),
};
export default meta;
type Story = StoryObj;

/** The library's own close icon (react-sliding-pane `IconClose`): a left-pointing chevron, no accessible name. */
const LibraryClose = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 13 22">
    <path fill="currentColor" fillRule="evenodd" d="M4 11l8 8c.6.5.6 1.5 0 2-.5.6-1.5.6-2 0l-9-9c-.6-.5-.6-1.5 0-2l9-9c.5-.6 1.5-.6 2 0 .6.5.6 1.5 0 2l-8 8z" />
  </svg>
);

/**
 * BEFORE: the markup `react-sliding-pane` 7.3 renders inside its modal (class names from its source), at the call sites'
 * `width="600px"`, with the one pane surface every pane now gets from `ThemedSlidingPane` (`foundations.slidingPaneSurface`).
 */
const Before = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex h-[34rem] w-[600px] max-w-full flex-col overflow-hidden">
    <div
      className={`slide-pane slide-pane_from_right content-after-open h-full! w-full ${slidingPaneSurface.pane} ${slidingPaneSurface.header} ${slidingPaneSurface.content}`}
      style={{ transform: "none", margin: 0 }}
    >
      <div className="slide-pane__header">
        <div className="slide-pane__close" role="button" tabIndex={0}>
          <LibraryClose />
        </div>
        <div className="slide-pane__title-wrapper">
          <h2 className="slide-pane__title">{title}</h2>
          <div className="slide-pane__subtitle" />
        </div>
      </div>
      <div className="slide-pane__content">{children}</div>
    </div>
  </div>
);

/** AFTER: OverlayHeader (eyebrow, title, Close at the far right) and, where the panel has actions, a pinned OverlayFooter. */
const After = ({ eyebrow, title, footer, children }: { eyebrow: ReactNode; title: string; footer?: ReactNode; children: ReactNode }) => (
  <div className={`flex h-[34rem] w-[600px] max-w-full flex-col overflow-hidden shadow-lg ${slidingPaneSurface.pane}`}>
    <OverlayHeader eyebrow={eyebrow} title={title} onClose={() => undefined} />
    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">{children}</div>
    {footer}
  </div>
);

const Pair = ({ before, after, note }: { before: ReactNode; after: ReactNode; note: string }) => (
  <div className="space-y-3">
    <p className="max-w-3xl text-sm text-slate-600 dark:text-slate-300">{note}</p>
    <div className="flex flex-wrap items-start gap-8">
      <figure className="m-0">
        <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Before: react-sliding-pane header (as the app draws it today)</figcaption>
        {before}
      </figure>
      <figure className="m-0">
        <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">After: OverlayHeader (eyebrow, title, Close at the far right)</figcaption>
        {after}
      </figure>
    </div>
  </div>
);

/** The match drawer's eyebrow: the sentence plus the source's logo (xs, 16px) in the eyebrow's own muted colour. */
const MatchEyebrow = () => (
  <span className="inline-flex items-center gap-1.5">
    <span>Match metadata on</span>
    <SourceMark source="comicvine" size="xs" colorClassName="text-slate-500 dark:text-slate-400" />
  </span>
);

const card = `flex gap-3 rounded-lg border p-3 ${border.base}`;
const Cover = () => <div aria-hidden="true" className="h-20 w-14 flex-none rounded bg-slate-200 dark:bg-slate-700" />;

const MatchBody = () => (
  <div className="space-y-3 text-sm">
    {[
      ["Batman #12 (2012)", "DC Comics", "98"],
      ["Batman #12 (2016)", "DC Comics", "74"],
      ["Batman: Detective Comics #12", "DC Comics", "61"],
    ].map(([name, publisher, score]) => (
      <div key={name} className={card}>
        <Cover />
        <div className="min-w-0 flex-1">
          <p className="font-medium text-slate-800 dark:text-slate-100">{name}</p>
          <p className="text-slate-600 dark:text-slate-300">{publisher}</p>
          <div className="mt-2 flex items-center gap-2">
            <Badge size="sm" tone="success">{score}% match</Badge>
            <Button size="sm" variant="primary">Use this match</Button>
          </div>
        </div>
      </div>
    ))}
  </div>
);

const EditBody = () => (
  <div className="space-y-4">
    <Field label="Series">{(c) => <Input {...c} defaultValue="Teenage Mutant Ninja Turtles" />}</Field>
    <Field label="Issue number">{(c) => <Input {...c} defaultValue="14" />}</Field>
    <Field label="Publisher">{(c) => <Input {...c} defaultValue="IDW Publishing" />}</Field>
    <Field label="Cover date">{(c) => <Input {...c} defaultValue="2012-04-01" />}</Field>
  </div>
);

const AnalysisBody = () => (
  <div className="text-sm">
    <pre className="text-sm">/comics/Batman/Batman 012 (2012)/page-003.jpg</pre>
    <div aria-hidden="true" className="mt-3 h-48 rounded bg-slate-200 dark:bg-slate-700" />
    <pre className="mt-3 font-hasklig text-sm">{`{
  "width": 1988,
  "height": 3056,
  "colorSpace": "sRGB",
  "dominantColors": ["#1b2a49", "#d9a441"]
}`}</pre>
  </div>
);

const LibraryMatchesBody = () => (
  <div className="space-y-3 text-sm">
    {["Batman #12", "Batman #13", "Batman #14"].map((n) => (
      <div key={n} className={card}>
        <Cover />
        <div className="min-w-0 flex-1">
          <p className="font-medium text-slate-800 dark:text-slate-100">{n}</p>
          <p className="text-slate-600 dark:text-slate-300">In your library, not yet matched to this volume</p>
        </div>
      </div>
    ))}
  </div>
);

export const ComicDetailMatches: Story = {
  name: "ComicDetail side panel: ComicVine, Metron, GCD matches",
  render: () => (
    <Pair
      note="Titles before: 'Comic Vine Search Matches', 'Metron Search Matches', 'Grand Comics Database Matches'. Applied in the app: eyebrow = 'Match metadata on' + the source's logo (xs, 16px), title = the issue ('Batman #12'). The apply action lives on each result card, so there is no footer."
      before={<Before title="Comic Vine Search Matches"><MatchBody /></Before>}
      after={<After eyebrow={<MatchEyebrow />} title="Batman #12"><MatchBody /></After>}
    />
  ),
};

export const ComicDetailEditMetadata: Story = {
  name: "ComicDetail side panel: Edit Metadata",
  render: () => (
    <Pair
      note="Title today: 'Edit Metadata'. Applied in the app: eyebrow = the comic's title ('Batman #12'), title = 'Edit Metadata'. The form has no Save or Cancel action yet (its submit is a no-op), so there is no footer; when it gains one, use OverlayFooter (Save with the diskette glyph, then Cancel). The panel's real form is placeholder fields here."
      before={<Before title="Edit Metadata"><EditBody /></Before>}
      after={
        <After
          eyebrow="Batman #12"
          title="Edit Metadata"
        >
          <EditBody />
        </After>
      }
    />
  ),
};

export const ImageAnalysis: Story = {
  name: "Archive Operations: Image Analysis",
  render: () => (
    <Pair
      note="Applied in the app: eyebrow 'Archive operations', title 'Image Analysis'. Read-only, so no footer."
      before={<Before title="Image Analysis"><AnalysisBody /></Before>}
      after={<After eyebrow="Archive operations" title="Image Analysis"><AnalysisBody /></After>}
    />
  ),
};

export const PotentialMatches: Story = {
  name: "Volume detail: Potential Matches in Library",
  render: () => (
    <Pair
      note="Applied in the app: eyebrow 'Volume', title 'Potential Matches in Library'. Read-only list, so no footer."
      before={<Before title="Potential Matches in Library"><LibraryMatchesBody /></Before>}
      after={<After eyebrow="Volume" title="Potential Matches in Library"><LibraryMatchesBody /></After>}
    />
  ),
};

/**
 * The match drawer's states in the ACTIVE theme (Storybook toolbar Theme: Light / Dark): the pinned search strip, the "N matches"
 * heading and rule, a result card, loading and error, all on the one pane surface. Check the header text, eyebrow, strip and
 * heading read in both themes.
 */
export const MatchDrawerThemed: Story = {
  name: "Match drawer in the toolbar theme (light and dark)",
  render: () => (
    <div className="space-y-3">
      <p className="max-w-3xl text-sm text-slate-600 dark:text-slate-300">
        Switch the Theme toolbar between Light and Dark: the pane, header, search strip, heading and cards follow it. The pane no longer follows the OS colour scheme.
      </p>
      <div className="flex flex-wrap items-start gap-8">
        <figure className="m-0">
          <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Results</figcaption>
          <After eyebrow={<MatchEyebrow />} title="Teenage Mutant Ninja Turtles New Animated Adventures Free Comic Book Day #2013">
            <div className={`sticky top-0 z-10 -mx-6 -mt-4 px-6 pt-4 pb-3 ${surface.page}`}>
              <CollapsibleSearchForm source="comicvine" onSearch={() => undefined} />
            </div>
            <SectionHeading level={3} size="sm" rule>34 matches</SectionHeading>
            <MatchBody />
          </After>
        </figure>
        <figure className="m-0">
          <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Loading and error</figcaption>
          <After eyebrow={<MatchEyebrow />} title="Batman #12">
            <div className={`sticky top-0 z-10 -mx-6 -mt-4 px-6 pt-4 pb-3 ${surface.page}`}>
              <CollapsibleSearchForm source="comicvine" onSearch={() => undefined} />
            </div>
            <div className="flex items-center gap-3 py-6">
              <Spinner size="md" label="Searching ComicVine…" />
              <span aria-hidden="true" className={`${type.body} ${text.muted}`}>Searching ComicVine…</span>
            </div>
            <Alert tone="danger" title="Couldn't search ComicVine">Request failed with status code 502</Alert>
          </After>
        </figure>
      </div>
    </div>
  ),
};
