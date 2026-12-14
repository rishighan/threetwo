import React, { ReactElement, useMemo, useState } from "react";
import { isEmpty, isNil } from "lodash";
import Select from "react-select";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { AIRDCPP_SERVICE_BASE_URI } from "../../../../constants/endpoints";
import { SettingsApiError } from "../api";
import { usePatchSettings, useSettingsValues } from "../hooks";

const HUBS_KEY = "acquisition.airdcpp.hubs";

interface HubOption {
  value: string;
  label: string;
}

const EMPTY_HUBS: HubOption[] = [];

export const AirDCPPHubsForm = (): ReactElement => {
  const { data: settings, isLoading, isError, refetch } = useSettingsValues();
  const patch = usePatchSettings();

  // Empty body: the server resolves the stored AirDC++ credentials itself.
  const { data: hubs, isError: hubsError } = useQuery({
    queryKey: ["hubs"],
    queryFn: async () =>
      await axios({ url: `${AIRDCPP_SERVICE_BASE_URI}/getHubs`, method: "POST", data: {} }),
    enabled: !!settings,
  });

  const hubList: HubOption[] = isNil(hubs?.data)
    ? []
    : hubs!.data.map(({ hub_url, identity }: { hub_url: string; identity: { name: string } }) => ({
        value: hub_url,
        label: identity.name,
      }));

  const stored = settings?.values[HUBS_KEY]?.value;
  const storedHubs: HubOption[] = useMemo(
    () => (Array.isArray(stored) ? (stored as HubOption[]) : EMPTY_HUBS),
    [stored],
  );
  // null = untouched, show the stored selection; survives re-renders and refetches.
  const [selection, setSelection] = useState<HubOption[] | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (isLoading) return <div>Loading...</div>;
  if (isError || !settings) return <div>Error loading settings.</div>;

  return (
    <>
      {hubsError && (
        <article role="alert" className="mt-4 max-w-screen-md rounded-lg bg-red-50 p-4 text-red-800">
          Could not load hubs from AirDC++. Check the AirDC++ connection settings.
        </article>
      )}
      {!isEmpty(hubList) || !isEmpty(storedHubs) ? (
        <form
          className="mt-10"
          onSubmit={async (e) => {
            e.preventDefault();
            if (conflict) return;
            setMessage(null);
            setSubmitting(true);
            try {
              await patch.mutateAsync({
                baseVersion: settings.version,
                changes: { [HUBS_KEY]: selection ?? storedHubs },
              });
              setSelection(null);
            } catch (err) {
              if (err instanceof SettingsApiError && err.status === 409) setConflict(true);
              else if (err instanceof SettingsApiError && err.status === 422)
                setMessage(err.errors?.[HUBS_KEY] ?? err.message);
              else setMessage(err instanceof Error ? err.message : "Saving hubs failed.");
            } finally {
              setSubmitting(false);
            }
          }}
        >
          <h2 className="text-xl">Configure DC++ Hubs</h2>
          <article
            role="alert"
            className="mt-4 max-w-screen-md rounded-lg border-s-4 border-blue-500 bg-blue-50 p-4 dark:border-blue-600 dark:bg-blue-300 dark:text-slate-600"
          >
            <h6>
              Select the hubs you want to perform searches against. Your selection in the
              dropdown <strong>will replace</strong> the existing selection.
            </h6>
          </article>
          <div className="field">
            <label className="mt-3 block py-1">AirDC++ Hubs</label>
            <Select
              className="basic-multi-select"
              placeholder="Select Hubs to Search Against"
              options={hubList}
              value={selection ?? storedHubs}
              onChange={(v: any) => setSelection(v ? [...v] : [])}
              isClearable
              isMulti
            />
          </div>
          <button
            type="submit"
            disabled={conflict || submitting}
            className="flex space-x-1 rounded-lg border border-green-400 bg-green-200 px-4 py-2 text-gray-500 hover:bg-transparent hover:text-green-600 focus:outline-none focus:ring disabled:opacity-50 sm:mt-5 sm:flex-row sm:items-center dark:border-green-200"
          >
            Submit
          </button>
          {conflict && (
            <div role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-red-800">
              Settings changed elsewhere, reload
              <button
                type="button"
                className="ml-3 underline"
                onClick={() => {
                  setConflict(false);
                  setMessage(null);
                  setSelection(null);
                  patch.reset();
                  refetch();
                }}
              >
                Reload
              </button>
            </div>
          )}
          {message && <p role="alert" className="mt-2 text-red-600">{message}</p>}
        </form>
      ) : hubsError ? null : (
        <article
          role="alert"
          className="mt-4 max-w-screen-md rounded-lg border-s-4 border-yellow-500 bg-yellow-50 p-4 dark:border-yellow-600 dark:bg-yellow-300 dark:text-slate-600"
        >
          No configured hubs detected in AirDC++. <br />
          Configure a hub in AirDC++ and then select a default hub here.
        </article>
      )}
      {!isEmpty(storedHubs) && (
        <div>
          <span className="mb-4 mt-10 flex items-center">
            <span className="pr-5 text-xl text-slate-500 dark:text-slate-200">Default Hub for Searches</span>
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-400"></span>
          </span>
          <div className="block max-w-sm rounded-lg border border-gray-200 bg-white p-6 shadow dark:border-gray-700 dark:bg-slate-400">
            {storedHubs.map(({ value, label }) => (
              <div key={value}>
                <div>{label}</div>
                <span className="text-xs">{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default AirDCPPHubsForm;
