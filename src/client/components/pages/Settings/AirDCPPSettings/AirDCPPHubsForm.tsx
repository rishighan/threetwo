import React, { ReactElement, useId, useMemo, useState } from "react";
import { isEmpty, isNil } from "lodash";
import Select from "react-select";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { AIRDCPP_SERVICE_BASE_URI } from "../../../../constants/endpoints";
import { SettingsApiError } from "../api";
import { usePatchSettings, useSettingsValues } from "../hooks";
import { Button, SectionHeading, Spinner } from "../../../ui/primitives";
import { border, status, surface, text } from "../../../ui/foundations";

const HUBS_KEY = "acquisition.airdcpp.hubs";

interface HubOption {
  value: string;
  label: string;
}

const EMPTY_HUBS: HubOption[] = [];

/** react-select (unstyled) themed with the approved boxed-control recipe (ui/forms/controlStyles). */
const selectClassNames = {
  control: ({ isFocused }: { isFocused: boolean }) =>
    `min-h-[38px] rounded-lg border bg-white px-2 py-1 text-sm dark:bg-slate-800 ${
      isFocused
        ? "border-slate-500 ring-2 ring-slate-400/40 dark:border-slate-400"
        : "border-slate-300 dark:border-slate-600"
    }`,
  placeholder: () => "text-slate-400 dark:text-slate-500",
  input: () => "text-slate-900 dark:text-white",
  valueContainer: () => "gap-1",
  multiValue: () => "rounded-md bg-slate-100 dark:bg-slate-700",
  multiValueLabel: () => "px-1.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-200",
  multiValueRemove: () => "rounded-r-md px-1 text-slate-500 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-600",
  indicatorsContainer: () => "gap-1 text-slate-400",
  clearIndicator: () => "p-1 hover:text-slate-600 dark:hover:text-slate-300",
  dropdownIndicator: () => "p-1 hover:text-slate-600 dark:hover:text-slate-300",
  indicatorSeparator: () => "my-1 w-px bg-slate-200 dark:bg-slate-700",
  menu: () =>
    "mt-1 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-800",
  option: ({ isFocused, isSelected }: { isFocused: boolean; isSelected: boolean }) =>
    `px-3 py-2 ${isSelected ? "font-medium text-slate-900 dark:text-white" : "text-slate-700 dark:text-slate-200"} ${
      isFocused ? "bg-slate-100 dark:bg-slate-700" : ""
    }`,
  noOptionsMessage: () => "px-3 py-2 text-slate-500 dark:text-slate-400",
};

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
  const selectId = useId();

  if (isLoading) return <Spinner size="lg" label="Loading..." />;
  if (isError || !settings)
    return <div className={`rounded-lg px-4 py-3 text-sm ${status.danger}`}>Error loading settings.</div>;

  return (
    <div className="space-y-6">
      <SectionHeading>Configure DC++ Hubs</SectionHeading>
      {hubsError && (
        <article role="alert" className={`flex items-start gap-2 rounded-lg px-4 py-3 text-sm ${status.danger}`}>
          <i aria-hidden="true" className="icon-[solar--danger-triangle-bold] mt-0.5 h-4 w-4 shrink-0" />
          <span>Could not load hubs from AirDC++. Check the AirDC++ connection settings.</span>
        </article>
      )}
      {!isEmpty(hubList) || !isEmpty(storedHubs) ? (
        <form
          className="space-y-4"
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
          <article role="alert" className={`flex items-start gap-2 rounded-lg px-4 py-3 text-sm ${status.info}`}>
            <i aria-hidden="true" className="icon-[solar--info-circle-bold] mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Select the hubs you want to perform searches against. Your selection in the
              dropdown <strong>will replace</strong> the existing selection.
            </span>
          </article>
          <div className="space-y-1.5">
            <label htmlFor={selectId} className={`block text-sm font-medium ${text.secondary}`}>
              AirDC++ Hubs
            </label>
            {/* react-select stays: the approved library has no multi-select. Themed to the boxed control colours. */}
            <Select
              inputId={selectId}
              className="basic-multi-select"
              classNamePrefix="hubs"
              classNames={selectClassNames}
              unstyled
              placeholder="Select Hubs to Search Against"
              options={hubList}
              value={selection ?? storedHubs}
              onChange={(v: any) => setSelection(v ? [...v] : [])}
              isClearable
              isMulti
            />
          </div>
          {conflict && (
            <div role="alert" className={`flex flex-wrap items-center gap-3 rounded-lg px-4 py-3 text-sm ${status.danger}`}>
              <span className="flex-1">Settings changed elsewhere, reload</span>
              <Button
                size="sm"
                icon="icon-[solar--refresh-linear]"
                onClick={() => {
                  setConflict(false);
                  setMessage(null);
                  setSelection(null);
                  patch.reset();
                  refetch();
                }}
              >
                Reload
              </Button>
            </div>
          )}
          {message && (
            <p role="alert" className={`rounded-lg px-4 py-3 text-sm ${status.danger}`}>
              {message}
            </p>
          )}
          <div className={`flex items-center gap-3 border-t pt-4 ${border.base}`}>
            <Button
              type="submit"
              variant="primary"
              icon="icon-[solar--diskette-bold-duotone]"
              disabled={conflict}
              loading={submitting}
            >
              Submit
            </Button>
          </div>
        </form>
      ) : hubsError ? null : (
        <article role="alert" className={`flex items-start gap-2 rounded-lg px-4 py-3 text-sm ${status.warning}`}>
          <i aria-hidden="true" className="icon-[solar--danger-triangle-bold] mt-0.5 h-4 w-4 shrink-0" />
          <span>
            No configured hubs detected in AirDC++. <br />
            Configure a hub in AirDC++ and then select a default hub here.
          </span>
        </article>
      )}
      {!isEmpty(storedHubs) && (
        <div>
          <SectionHeading level={3} rule>
            Default Hub for Searches
          </SectionHeading>
          <ul className={`max-w-sm divide-y rounded-lg border ${border.base} ${surface.subtle} divide-slate-200 dark:divide-slate-700`}>
            {storedHubs.map(({ value, label }) => (
              <li key={value} className="px-4 py-3">
                <div className={`text-sm font-medium ${text.primary}`}>{label}</div>
                <span className={`font-hasklig text-xs ${text.muted}`}>{value}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AirDCPPHubsForm;
