import axios from "axios";
import type {
  ISettingsRegistryResponse,
  ISettingsValuesResponse,
  ISettingsPatchRequest,
  ISettingsPatchResponse,
  ISettingsTestRequest,
  ISettingsTestResponse,
} from "threetwo-ui-typings";
import { SETTINGS_SERVICE_BASE_URI } from "../../../constants/endpoints";

export class SettingsApiError extends Error {
  status: number;
  errors?: Record<string, string>;
  currentVersion?: number;

  constructor(
    message: string,
    status: number,
    extra: { errors?: Record<string, string>; currentVersion?: number } = {},
  ) {
    super(message);
    this.name = "SettingsApiError";
    this.status = status;
    this.errors = extra.errors;
    this.currentVersion = extra.currentVersion;
    Object.setPrototypeOf(this, SettingsApiError.prototype);
  }
}

const toApiError = (e: any): SettingsApiError => {
  if (e instanceof SettingsApiError) return e;
  const res = e?.response;
  if (!res) return new SettingsApiError(e?.message ?? "Request failed", 0);
  // moleculer-web serialises the error as { name, message, code, type, data }
  const body = res.data ?? {};
  const data = body.data ?? body;
  return new SettingsApiError(body.message ?? e?.message ?? "Request failed", res.status, {
    errors: data.errors,
    currentVersion: data.currentVersion,
  });
};

const call = async <T>(path: string, method: "GET" | "POST", data?: unknown): Promise<T> => {
  try {
    const res = await axios({
      url: `${SETTINGS_SERVICE_BASE_URI}/${path}`,
      method,
      ...(data !== undefined ? { data } : {}),
    });
    return res.data as T;
  } catch (e) {
    throw toApiError(e);
  }
};

export const fetchRegistry = (): Promise<ISettingsRegistryResponse> =>
  call("registry", "GET");
export const fetchValues = (): Promise<ISettingsValuesResponse> =>
  call("values", "GET");
export const patchSettings = (req: ISettingsPatchRequest): Promise<ISettingsPatchResponse> =>
  call("patch", "POST", req);
export const testGroup = (req: ISettingsTestRequest): Promise<ISettingsTestResponse> =>
  call("test", "POST", req);

export interface IDirectoryStatus {
  comicsDirectory?: { path?: string; exists?: boolean };
  userdataDirectory?: { path?: string; exists?: boolean };
}
export const fetchDirectoryStatus = (): Promise<IDirectoryStatus> =>
  call("getDirectoryStatus", "GET");
