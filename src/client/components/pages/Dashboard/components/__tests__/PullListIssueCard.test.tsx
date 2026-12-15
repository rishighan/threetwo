import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { PullListIssueCard, PullListIssue } from "../PullListIssueCard";

// Shapes taken from the real 2026/12/09 scrape (taskR): Absolute Flash #22 with 3 cover variants.
const grouped: PullListIssue = {
  name: "Absolute Flash #22",
  publisher: "DC Comics",
  cover: "https://img.example/base.jpg",
  url: "/comic/8133696/absolute-flash-22",
  variantCount: 3,
  variants: [
    { name: "Absolute Flash #22 Cover B KyuYong Eom Variant", cover: "https://img.example/b.jpg", url: "/comic/8133696/absolute-flash-22?variant=111", variantKind: "cover", variantLabel: "Cover B KyuYong Eom Variant", variantId: "111", variantConfidence: "high" },
    { name: "Absolute Flash #22 Cover D 1:25 Aka Variant", cover: "https://img.example/d.jpg", url: "/comic/8133696/absolute-flash-22?variant=222", variantKind: "incentive", variantLabel: "Cover D 1:25 Aka Variant", variantId: "222", incentiveRatio: "1:25", variantConfidence: "high" },
    { name: "Absolute Flash #22 Odd Variant", cover: "https://img.example/x.jpg", url: "/comic/8133696/absolute-flash-22?variant=333", variantKind: "other", variantLabel: "Odd Variant", variantId: "333", variantConfidence: "low" },
  ],
};
const plain: PullListIssue = { name: "Batman #1", publisher: "DC Comics", cover: "https://img.example/bat.jpg", url: "/comic/1/batman-1", variantCount: 0, variants: [] };

describe("PullListIssueCard", () => {
  it("renders one card with the base cover and a +N variants toggle", () => {
    render(<PullListIssueCard issue={grouped} onWant={jest.fn()} />);
    expect(screen.getAllByRole("button", { name: /want/i })).toHaveLength(1);
    expect(screen.getByText("Absolute Flash #22")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Home" })).toHaveAttribute("src", "https://img.example/base.jpg");
    expect(screen.getByRole("button", { name: /\+3 variants/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Absolute Flash #22" })).toHaveAttribute("href", "https://leagueofcomicgeeks.com/comic/8133696/absolute-flash-22");
  });

  it("toggles the variant strip with aria-expanded and aria-controls, via click and keyboard activation", () => {
    render(<PullListIssueCard issue={grouped} onWant={jest.fn()} />);
    const toggle = screen.getByRole("button", { name: /\+3 variants/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    const strip = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    expect(strip).toBeTruthy();
    expect(strip).not.toBeVisible();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(strip).toBeVisible();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(strip).not.toBeVisible();
    expect(toggle.tagName).toBe("BUTTON"); // native button: Enter and Space activate it
  });

  it("lists variant labels, kind or ratio badges and links to each variant url; low confidence is 'Possible variant'", () => {
    render(<PullListIssueCard issue={grouped} onWant={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /\+3 variants/ }));
    const strip = screen.getByRole("list", { name: "Variant covers" });
    const items = within(strip).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(within(items[0]).getByText("Cover B KyuYong Eom Variant")).toBeInTheDocument();
    expect(within(items[0]).getByText("Cover")).toBeInTheDocument();
    expect(within(items[1]).getByText("1:25")).toBeInTheDocument();
    expect(within(items[2]).getByText("Possible variant")).toBeInTheDocument();
    expect(within(items[2]).queryByText("Odd Variant")).not.toBeInTheDocument();
    expect(within(items[0]).getByRole("link")).toHaveAttribute("href", "https://leagueofcomicgeeks.com/comic/8133696/absolute-flash-22?variant=111");
  });

  it("applies Want to the issue, not to a variant", () => {
    const onWant = jest.fn();
    render(<PullListIssueCard issue={grouped} onWant={onWant} />);
    fireEvent.click(screen.getByRole("button", { name: /want/i }));
    expect(onWant).toHaveBeenCalledWith(grouped);
  });

  it("is unchanged (no toggle) without variants, and for an older payload with no variant fields", () => {
    const { rerender } = render(<PullListIssueCard issue={plain} onWant={jest.fn()} />);
    expect(screen.getByText("Batman #1")).toBeInTheDocument();
    expect(screen.queryByText(/variant/i)).not.toBeInTheDocument();
    rerender(<PullListIssueCard issue={{ name: "Old #2", publisher: "X", cover: null }} onWant={jest.fn()} />);
    expect(screen.queryByRole("button", { name: /variant/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /want/i })).toBeInTheDocument();
  });

  it("uses the singular for one variant", () => {
    render(<PullListIssueCard issue={{ ...grouped, variantCount: 1, variants: [grouped.variants![0]] }} onWant={jest.fn()} />);
    expect(screen.getByRole("button", { name: /\+1 variant$/ })).toBeInTheDocument();
  });
});
