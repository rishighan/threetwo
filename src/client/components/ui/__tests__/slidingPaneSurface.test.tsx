import React from "react";
import { render } from "@testing-library/react";
import { slidingPaneSurface } from "../foundations";

// Capture the className the wrapper hands to the library pane.
const mockPane = jest.fn((_props: { className?: string }) => null);
jest.mock("react-sliding-pane", () => ({ __esModule: true, default: (props: { className?: string }) => mockPane(props) }));

import { ThemedSlidingPane } from "../layout/ThemedSlidingPane";

const tokens = (s: string) => s.split(/\s+/).filter(Boolean);
const light = (s: string) => tokens(s).filter((t) => !t.startsWith("dark:"));
const dark = (s: string) => tokens(s).filter((t) => t.startsWith("dark:"));

describe("slidingPaneSurface: every pane surface has a light and a dark value", () => {
  it.each(["pane", "header", "content"] as const)("%s has both a light and a dark background and text colour", (key) => {
    const recipe = slidingPaneSurface[key];
    expect(light(recipe).some((t) => /bg-theme-light-bg/.test(t))).toBe(true);
    expect(dark(recipe).some((t) => /bg-theme-dark-bg/.test(t))).toBe(true);
    expect(light(recipe).some((t) => /text-slate-900/.test(t))).toBe(true);
    expect(dark(recipe).some((t) => /text-white/.test(t))).toBe(true);
  });

  it("the header has a light and a dark border", () => {
    expect(light(slidingPaneSurface.header).some((t) => /border-slate-200/.test(t))).toBe(true);
    expect(dark(slidingPaneSurface.header).some((t) => /border-slate-700/.test(t))).toBe(true);
  });

  it("is the same surface as the reconciler drawer (page surface), never a prefers-color-scheme or hard-coded colour", () => {
    const all = Object.values(slidingPaneSurface).join(" ");
    expect(all).not.toMatch(/#[0-9a-f]{3,6}|prefers-color-scheme|bg-white|bg-slate-9/i);
  });

  it("the library's double-underscore class names are escaped once (Tailwind would otherwise turn them into spaces and the rule would never match)", () => {
    for (const key of ["header", "content", "bare"] as const) {
      expect(slidingPaneSurface[key]).toMatch(/slide-pane\\_\\_(header|content)/);
      expect(slidingPaneSurface[key]).not.toMatch(/slide-pane__|\\\\/);
    }
  });

  it("the pane, header and content rules are important (the library CSS is unlayered and would win)", () => {
    for (const key of ["pane", "header", "content"] as const) {
      expect(tokens(slidingPaneSurface[key]).filter((t) => /bg-theme/.test(t)).every((t) => t.endsWith("!"))).toBe(true);
    }
  });
});

describe("ThemedSlidingPane", () => {
  beforeEach(() => mockPane.mockClear());

  it("puts the one surface recipe on every pane", () => {
    render(<ThemedSlidingPane isOpen onRequestClose={() => undefined} title="Edit Metadata">x</ThemedSlidingPane>);
    const cls = mockPane.mock.calls[0][0].className ?? "";
    for (const key of ["pane", "header", "content"] as const) expect(cls).toContain(slidingPaneSurface[key]);
    expect(cls).not.toContain(slidingPaneSurface.bare);
  });

  it("bare (the match drawers) adds the bare content column, and keeps a caller's className", () => {
    render(<ThemedSlidingPane bare className="extra" isOpen onRequestClose={() => undefined}>x</ThemedSlidingPane>);
    const cls = mockPane.mock.calls[0][0].className ?? "";
    expect(cls).toContain(slidingPaneSurface.bare);
    expect(cls).toContain("extra");
  });
});
