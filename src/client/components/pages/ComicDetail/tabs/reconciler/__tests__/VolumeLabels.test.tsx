import React from "react";
import { render, screen } from "@testing-library/react";
import { describeVolumeValue } from "../reconciler.utils";
import { ScalarFieldRow } from "../ReconcilerFieldRows";

describe("describeVolumeValue", () => {
  it("labels a 4-digit 1900-2100 number as a year, any source", () => {
    expect(describeVolumeValue("2012", "comicvine")).toBe("year");
    expect(describeVolumeValue("1900", "metron")).toBe("year");
    expect(describeVolumeValue("2100", "gcd")).toBe("year");
    expect(describeVolumeValue("1990", "comicInfo")).toBe("year");
  });
  it("labels other numbers from ComicVine / Metron as a volume id", () => {
    expect(describeVolumeValue("42285", "comicvine")).toBe("volume id");
    expect(describeVolumeValue("7", "metron")).toBe("volume id");
    expect(describeVolumeValue("1899", "comicvine")).toBe("volume id");
    expect(describeVolumeValue("2101", "metron")).toBe("volume id");
  });
  it("gives no label otherwise", () => {
    expect(describeVolumeValue("42285", "gcd")).toBeNull();
    expect(describeVolumeValue("42285", "comicInfo")).toBeNull();
    expect(describeVolumeValue("Vol. 2", "comicvine")).toBeNull();
    expect(describeVolumeValue("", "comicvine")).toBeNull();
    expect(describeVolumeValue(undefined, "comicvine")).toBeNull();
    expect(describeVolumeValue(" 2012 ", "comicvine")).toBe("year");
    expect(describeVolumeValue("20120", "gcd")).toBeNull();
  });
});

const row = (fieldKey: string, label: string) =>
  render(
    <div>
      <ScalarFieldRow
        fieldKey={fieldKey}
        fieldConfig={{ label, comicInfoKey: label } as any}
        candidates={[
          { source: "comicvine", value: "42285" },
          { source: "metron", value: "2012" },
        ]}
        selectedSource={null}
        activeSources={["comicvine", "metron"]}
        isUnresolved={false}
        onSelect={() => {}}
      />
    </div>,
  );

describe("Volume value labels", () => {
  it("render under each Volume value", () => {
    row("volume", "Volume");
    const kinds = screen.getAllByTestId("reconciler-value-kind").map((e) => e.textContent);
    expect(kinds).toEqual(["volume id", "year"]);
  });
  it("do not render on other fields", () => {
    row("issueNumber", "Issue Number");
    expect(screen.queryByTestId("reconciler-value-kind")).toBeNull();
  });
});
