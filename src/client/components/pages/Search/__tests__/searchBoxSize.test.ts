import { readFileSync } from "fs";
import { join } from "path";

// One size for every search box: the approved Input's own text-sm, no per-box override.
const files = [
  "Search/Search.tsx",
  "Library/components/SearchBar.tsx",
  "ComicDetail/acquisition/AcquisitionPanel.tsx",
  "ComicDetail/acquisition/TorrentSearchPanel.tsx",
];

describe("search boxes", () => {
  it.each(files)("%s does not override the Input text size", (f) => {
    const src = readFileSync(join(__dirname, "../..", f), "utf8");
    expect(src).not.toMatch(/className="[^"]*pl-10[^"]*text-(base|lg|xs)/);
    expect(src).not.toContain("text-base!");
  });
});
