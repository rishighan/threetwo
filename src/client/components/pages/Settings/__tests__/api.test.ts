import axios from "axios";
import { SETTINGS_SERVICE_BASE_URI } from "../../../../constants/endpoints";
import {
  fetchRegistry,
  fetchValues,
  patchSettings,
  testGroup,
  SettingsApiError,
} from "../api";

jest.mock("axios", () => ({ __esModule: true, default: jest.fn() }));
const mockAxios = axios as unknown as jest.Mock;

beforeEach(() => mockAxios.mockReset());

describe("settings api", () => {
  it("fetchRegistry GETs /registry", async () => {
    mockAxios.mockResolvedValue({ data: { version: 1, defs: [] } });
    await expect(fetchRegistry()).resolves.toEqual({ version: 1, defs: [] });
    expect(mockAxios).toHaveBeenCalledWith(
      expect.objectContaining({ url: `${SETTINGS_SERVICE_BASE_URI}/registry`, method: "GET" }),
    );
  });

  it("fetchValues GETs /values", async () => {
    mockAxios.mockResolvedValue({ data: { version: 4, values: {} } });
    await expect(fetchValues()).resolves.toEqual({ version: 4, values: {} });
    expect(mockAxios).toHaveBeenCalledWith(
      expect.objectContaining({ url: `${SETTINGS_SERVICE_BASE_URI}/values`, method: "GET" }),
    );
  });

  it("patchSettings POSTs /patch with the body", async () => {
    const req = { baseVersion: 4, changes: { "a.b": 1 } };
    mockAxios.mockResolvedValue({ data: { version: 5, values: {} } });
    await expect(patchSettings(req)).resolves.toEqual({ version: 5, values: {} });
    expect(mockAxios).toHaveBeenCalledWith(
      expect.objectContaining({ url: `${SETTINGS_SERVICE_BASE_URI}/patch`, method: "POST", data: req }),
    );
  });

  it("testGroup POSTs /test with the body", async () => {
    const req = { group: "G", overrides: { x: 1 } };
    mockAxios.mockResolvedValue({ data: { ok: true, message: "fine" } });
    await expect(testGroup(req)).resolves.toEqual({ ok: true, message: "fine" });
    expect(mockAxios).toHaveBeenCalledWith(
      expect.objectContaining({ url: `${SETTINGS_SERVICE_BASE_URI}/test`, method: "POST", data: req }),
    );
  });

  it("rejects 422 with SettingsApiError carrying errors (moleculer-web data shape)", async () => {
    mockAxios.mockRejectedValue({
      response: {
        status: 422,
        data: { name: "MoleculerClientError", message: "Validation failed", code: 422, data: { errors: { "a.b": "bad" } } },
      },
    });
    const err = await patchSettings({ baseVersion: 1, changes: {} }).catch((e) => e);
    expect(err).toBeInstanceOf(SettingsApiError);
    expect(err.status).toBe(422);
    expect(err.errors).toEqual({ "a.b": "bad" });
    expect(err.currentVersion).toBeUndefined();
  });

  it("rejects 409 with currentVersion", async () => {
    mockAxios.mockRejectedValue({
      response: { status: 409, data: { code: 409, message: "Conflict", data: { currentVersion: 7 } } },
    });
    const err = await patchSettings({ baseVersion: 1, changes: {} }).catch((e) => e);
    expect(err).toBeInstanceOf(SettingsApiError);
    expect(err.status).toBe(409);
    expect(err.currentVersion).toBe(7);
  });

  it("wraps network errors with status 0", async () => {
    mockAxios.mockRejectedValue(new Error("Network Error"));
    const err = await fetchValues().catch((e) => e);
    expect(err).toBeInstanceOf(SettingsApiError);
    expect(err.status).toBe(0);
  });
});
