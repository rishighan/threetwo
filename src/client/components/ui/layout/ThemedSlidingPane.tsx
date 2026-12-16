/**
 * The one `react-sliding-pane` wrapper for the app: every pane (ComicDetail side panel, Image Analysis, Potential Matches) goes through it,
 * so the pane surface, header and content follow the app's light / dark mode the same way (`foundations.slidingPaneSurface`).
 * It also loads the library stylesheet. `bare` is for the match drawers, which draw their own header and scroll their own body.
 *
 * Not a visual primitive: it adds no markup of its own, only the surface classes.
 */
import React from "react";
import "react-sliding-pane/dist/react-sliding-pane.css";
import SlidingPane, { type ReactSlidingPaneProps } from "react-sliding-pane";
import { slidingPaneSurface } from "../foundations";
import { cx } from "../primitives/cx";

export interface ThemedSlidingPaneProps extends ReactSlidingPaneProps {
  /** Drop the library's content padding and scroll (the child lays itself out). */
  bare?: boolean;
}

export const ThemedSlidingPane = ({ bare = false, className, ...props }: ThemedSlidingPaneProps) => (
  <SlidingPane
    {...props}
    className={cx(
      slidingPaneSurface.pane,
      slidingPaneSurface.header,
      slidingPaneSurface.content,
      bare && slidingPaneSurface.bare,
      bare && "match-drawer",
      className,
    )}
  />
);

export default ThemedSlidingPane;
