import React, { ReactElement } from "react";
import { Form, Field } from "react-final-form";
import { isEmpty, isNil } from "lodash";
import Select from "react-select";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { AIRDCPP_SERVICE_BASE_URI } from "../../../../constants/endpoints";
import { usePatchSettings, useSettingsValues } from "../hooks";

const HUBS_KEY = "acquisition.airdcpp.hubs";

interface HubOption {
  value: string;
  label: string;
}

const SelectAdapter = ({ input, ...rest }: any) => <Select {...input} {...rest} isClearable isMulti />;

export const AirDCPPHubsForm = (): ReactElement => {
  const { data: settings, isLoading, isError, refetch } = useSettingsValues();
  const patch = usePatchSettings();

  // Empty body: the server resolves the stored AirDC++ credentials itself.
  const { data: hubs } = useQuery({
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
  const storedHubs: HubOption[] = Array.isArray(stored) ? (stored as HubOption[]) : [];

  if (isLoading) return <div>Loading...</div>;
  if (isError || !settings) return <div>Error loading settings.</div>;

  return (
    <>
      {!isEmpty(hubList) ? (
        <Form
          initialValues={{ hubs: storedHubs }}
          onSubmit={async (values: { hubs?: HubOption[] }) => {
            try {
              await patch.mutateAsync({
                baseVersion: settings.version,
                changes: { [HUBS_KEY]: values.hubs ?? [] },
              });
            } catch {
              refetch();
            }
          }}
          render={({ handleSubmit }) => (
            <form onSubmit={handleSubmit} className="mt-10">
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
                <Field
                  name="hubs"
                  component={SelectAdapter}
                  className="basic-multi-select"
                  placeholder="Select Hubs to Search Against"
                  options={hubList}
                />
              </div>
              <button
                type="submit"
                className="flex space-x-1 rounded-lg border border-green-400 bg-green-200 px-4 py-2 text-gray-500 hover:bg-transparent hover:text-green-600 focus:outline-none focus:ring sm:mt-5 sm:flex-row sm:items-center dark:border-green-200"
              >
                Submit
              </button>
              {patch.isError && <p role="alert" className="mt-2 text-red-600">Saving hubs failed.</p>}
            </form>
          )}
        />
      ) : (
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
