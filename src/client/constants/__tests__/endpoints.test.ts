describe("endpoints", () => {
  const original = process.env.VITE_UNDERLYING_HOSTNAME;
  afterEach(() => {
    if (original === undefined) delete process.env.VITE_UNDERLYING_HOSTNAME;
    else process.env.VITE_UNDERLYING_HOSTNAME = original;
  });

  it("builds every service URI from VITE_UNDERLYING_HOSTNAME", () => {
    process.env.VITE_UNDERLYING_HOSTNAME = "rook";
    jest.isolateModules(() => {
      const e = require("../endpoints");
      for (const k of [
        "JOB_QUEUE_SERVICE_BASE_URI",
        "QBITTORRENT_SERVICE_BASE_URI",
        "PROWLARR_SERVICE_BASE_URI",
        "TORRENT_JOB_SERVICE_BASE_URI",
        "AIRDCPP_SERVICE_BASE_URI",
      ]) {
        expect(e[k]).toContain("://rook:");
      }
    });
  });

  it("defaults to localhost when unset", () => {
    delete process.env.VITE_UNDERLYING_HOSTNAME;
    jest.isolateModules(() => {
      const e = require("../endpoints");
      expect(e.QBITTORRENT_SERVICE_BASE_URI).toBe(
        "http://localhost:3060/api/qbittorrent",
      );
    });
  });
});
