import { act, renderHook, waitFor } from "@testing-library/react";

const axiosMock = jest.fn();
jest.mock("axios", () => ({ __esModule: true, default: (...a: unknown[]) => axiosMock(...a) }));
jest.mock("filename-parser", () => ({ refineQuery: () => ({ inferredIssueDetails: { name: "" } }) }));
jest.mock("../../../../../constants/endpoints", () => ({ COMICVINE_SERVICE_URI: "http://cv", LIBRARY_SERVICE_HOST: "http://lib" }));
const clear = jest.fn();
jest.mock("../../../../../store", () => ({
  useStore: () => ({ comicvine: { clearScrapingStatus: clear }, metron: { clearScrapingStatus: clear } }),
}));

import { useComicVineMatching } from "../comicvine/useComicVineMatching";
import { useMetronMatching } from "../metron/useMetronMatching";

const manual = { issueName: "Batman", issueNumber: "12", issueYear: "2012" };

describe("ComicVine and Metron matching expose isLoading and error (same shape as GCD)", () => {
  afterEach(() => jest.restoreAllMocks());

  it("ComicVine: loading while the request runs, then the matches; an error sets its message and clears matches", async () => {
    let resolve!: (v: unknown) => void;
    axiosMock.mockReturnValueOnce(new Promise((r) => (resolve = r)));
    const { result } = renderHook(() => useComicVineMatching());
    expect(result.current.isLoading).toBe(false);
    act(() => result.current.prepareAndFetchMatches(undefined, undefined, manual));
    expect(result.current.isLoading).toBe(true);
    await act(async () => resolve({ data: [{ score: 1 }, { score: 9 }] }));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.comicVineMatches.map((m) => m.score)).toEqual([9, 1]);

    axiosMock.mockRejectedValueOnce(new Error("Request failed with status code 502"));
    act(() => result.current.prepareAndFetchMatches(undefined, undefined, manual));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBe("Request failed with status code 502");
    expect(result.current.comicVineMatches).toEqual([]);
  });

  it("Metron: a GraphQL error and a network error both surface as error; a new search clears it", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    const { result } = renderHook(() => useMetronMatching());

    fetchMock.mockResolvedValueOnce({ json: async () => ({ errors: [{ message: "Metron is not configured" }] }) });
    act(() => result.current.prepareAndFetchMatches(undefined, undefined, manual));
    await waitFor(() => expect(result.current.error).toBe("Metron is not configured"));
    expect(result.current.isLoading).toBe(false);

    fetchMock.mockRejectedValueOnce(new Error("Failed to fetch"));
    act(() => result.current.prepareAndFetchMatches(undefined, undefined, manual));
    await waitFor(() => expect(result.current.error).toBe("Failed to fetch"));

    fetchMock.mockResolvedValueOnce({ json: async () => ({ data: { metronVolumeBasedSearch: { finalMatches: [{ score: 3 }] } } }) });
    act(() => result.current.prepareAndFetchMatches(undefined, undefined, manual));
    await waitFor(() => expect(result.current.metronMatches).toHaveLength(1));
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });
});
