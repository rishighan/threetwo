import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ISettingsPatchRequest, ISettingsTestRequest } from "threetwo-ui-typings";
import { fetchDirectoryStatus, fetchRegistry, fetchValues, patchSettings, testGroup } from "./api";

export const useSettingsRegistry = () =>
  useQuery({ queryKey: ["settings", "registry"], queryFn: fetchRegistry });

export const useSettingsValues = () =>
  useQuery({ queryKey: ["settings", "values"], queryFn: fetchValues });

export const usePatchSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: ISettingsPatchRequest) => patchSettings(req),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["settings", "values"] }),
  });
};

export const useTestGroup = () =>
  useMutation({ mutationFn: (req: ISettingsTestRequest) => testGroup(req) });

export const useDirectoryStatus = () =>
  useQuery({ queryKey: ["settings", "directoryStatus"], queryFn: fetchDirectoryStatus });
