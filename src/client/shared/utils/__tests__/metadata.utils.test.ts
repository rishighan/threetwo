import { determineCoverFile, displayIssueNumber } from "../metadata.utils";
import { LIBRARY_SERVICE_HOST } from "../../../constants/endpoints";

describe("determineCoverFile", () => {
  it("builds the rawFile cover URL with exactly one slash between host and an absolute cover.filePath", () => {
    const result = determineCoverFile({
      rawFileDetails: {
        name: "Some Comic 001",
        cover: { filePath: "/userdata/covers/Some Comic 001/cover-000.png" },
      },
    });

    expect(result.url).toBe(
      `${LIBRARY_SERVICE_HOST}/userdata/covers/Some%20Comic%20001/cover-000.png`,
    );
    expect(result.url).not.toContain("//userdata");
  });
});

describe("displayIssueNumber", () => {
  const inferredZero = { inferredMetadata: { issue: { number: 0 } } };
  it("never shows a want's placeholder inferred 0", () => {
    expect(displayIssueNumber({ ...inferredZero, rawFileDetails: { name: null } })).toBeUndefined();
    expect(displayIssueNumber({ ...inferredZero, wanted: { issue: { issueNumber: "15" } } })).toBe("15");
  });
  it("prefers the canonical number, else the filename's", () => {
    expect(displayIssueNumber({ ...inferredZero, canonicalMetadata: { issueNumber: { value: "15" } } })).toBe("15");
    expect(displayIssueNumber({ inferredMetadata: { issue: { number: 3 } }, rawFileDetails: { name: "Krang 003" } })).toBe("3");
  });
});
