import React, {
  ReactElement,
  useEffect,
  useRef,
  useState,
} from "react";
import ellipsize from "ellipsize";
import { toast } from "react-toastify";
import { Form, Field } from "react-final-form";
import { isEmpty, isNil, map } from "lodash";
import { useStore } from "../../../../store";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { AIRDCPP_SERVICE_BASE_URI } from "../../../../constants/endpoints";
import { useSettingsValues } from "../../Settings/hooks";
import type { Socket } from "socket.io-client";
import type { AcquisitionPanelProps } from "../../../../types";
import { Badge, Button, Icon } from "../../../ui/primitives";
import { Input } from "../../../ui/forms";

interface HubData {
  hub_url: string;
  identity: { name: string };
  value: string;
}

interface AirDCPPSearchResult {
  id: string;
  dupe?: unknown;
  type: { id: string; str: string };
  name: string;
  slots: { total: number; free: number };
  users: { user: { nicks: string; flags: string[] } };
  size: number;
}

export const AcquisitionPanel = (
  props: AcquisitionPanelProps,
): ReactElement => {
  const socketRef = useRef<Socket | undefined>(undefined);

  const [dcppQuery, setDcppQuery] = useState({});
  const [airDCPPSearchResults, setAirDCPPSearchResults] = useState<AirDCPPSearchResult[]>([]);
  const [airDCPPSearchStatus, setAirDCPPSearchStatus] = useState(false);
  const [airDCPPSearchInstance, setAirDCPPSearchInstance] = useState<{ id?: string; owner?: string; expires_in?: number }>({});
  const [airDCPPSearchInfo, setAirDCPPSearchInfo] = useState<{ query?: { pattern: string; extensions: string[]; file_type: string } }>({});

  const { comicObjectId } = props;
  const issueName = props.query.issue.name || "";
  const sanitizedIssueName = issueName.replace(/[^a-zA-Z0-9 ]/g, " ");

  useEffect(() => {
    const socket = useStore.getState().getSocket("manual");
    socketRef.current = socket;

    // --- Handlers ---
    const handleResultAdded = ({ result }: any) => {
      setAirDCPPSearchResults((prev) =>
        prev.some((r) => r.id === result.id) ? prev : [...prev, result],
      );
    };

    const handleResultUpdated = ({ result }: any) => {
      setAirDCPPSearchResults((prev) => {
        const idx = prev.findIndex((r) => r.id === result.id);
        if (idx === -1) return prev;
        if (JSON.stringify(prev[idx]) === JSON.stringify(result)) return prev;
        const next = [...prev];
        next[idx] = result;
        return next;
      });
    };

    const handleSearchInitiated = (data: any) => {
      setAirDCPPSearchInstance(data.instance);
    };

    const handleSearchesSent = (data: any) => {
      setAirDCPPSearchInfo(data.searchInfo);
    };

    // --- Subscribe once ---
    socket.on("searchResultAdded", handleResultAdded);
    socket.on("searchResultUpdated", handleResultUpdated);
    socket.on("searchInitiated", handleSearchInitiated);
    socket.on("searchesSent", handleSearchesSent);

    return () => {
      socket.off("searchResultAdded", handleResultAdded);
      socket.off("searchResultUpdated", handleResultUpdated);
      socket.off("searchInitiated", handleSearchInitiated);
      socket.off("searchesSent", handleSearchesSent);
      // if you want to fully close the socket:
      // useStore.getState().disconnectSocket("/manual");
    };
  }, []);

  // Credentials stay on the server; the browser only needs to know AirDC++ is configured.
  const { data: settingsValues } = useSettingsValues();
  const airDCPPConfigured = !isEmpty(
    settingsValues?.values?.["acquisition.airdcpp.hostname"]?.value,
  );

  const { data: hubs } = useQuery({
    queryKey: ["hubs"],
    queryFn: async () =>
      await axios({
        url: `${AIRDCPP_SERVICE_BASE_URI}/getHubs`,
        method: "POST",
        data: {},
      }),
    enabled: airDCPPConfigured,
  });

  useEffect(() => {
    const dcppSearchQuery = {
      query: {
        pattern: `${sanitizedIssueName.replace(/#/g, "")}`,
        extensions: ["cbz", "cbr", "cb7"],
      },
      hub_urls: map(hubs?.data, (item) => item.value),
      priority: 5,
    };
    setDcppQuery(dcppSearchQuery);
  }, [hubs, sanitizedIssueName]);

  const search = async (searchData: any) => {
    setAirDCPPSearchResults([]);
    socketRef.current?.emit("call", "socket.search", {
      query: searchData,
      namespace: "/manual",
    });
  };

  const download = async (
    searchInstanceId: string | number,
    resultId: string,
    comicObjectId: string,
    name: string,
    size: number,
    type: unknown,
  ): Promise<void> => {
    socketRef.current?.emit(
      "call",
      "socket.download",
      {
        searchInstanceId,
        resultId,
        comicObjectId,
        name,
        size,
        type,
      },
      (err: any) => {
        // moleculer-io acks with (error, result); surface a server-side failure.
        if (err) {
          toast.error(
            `Download failed: ${err.message ?? "unknown error"}`,
          );
        }
      },
    );
  };

  const getDCPPSearchResults = async (searchQuery: { issueName: string }) => {
    const manualQuery = {
      query: {
        pattern: `${searchQuery.issueName}`,
        extensions: ["cbz", "cbr", "cb7"],
      },
      hub_urls: [hubs?.data[0].hub_url],
      priority: 5,
    };

    search(manualQuery);
  };

  return (
    <>
      <div className="mt-5 mb-3">
        {!isEmpty(hubs?.data) ? (
          <Form
            onSubmit={getDCPPSearchResults}
            initialValues={{
              issueName,
            }}
            render={({ handleSubmit, form, submitting, pristine, values }) => (
              <form onSubmit={handleSubmit} role="search" aria-label="DC++ search">
                <Field name="issueName">
                  {({ input, meta }) => {
                    return (
                      <div className="w-full max-w-2xl">
                        <div className="flex flex-row">
                          <div className="relative flex flex-1">
                            <Icon icon="icon-[solar--magnifer-bold-duotone]" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
                            <Input
                              {...input}
                              aria-label="Search DC++"
                              className="rounded-r-none pl-10"
                              placeholder="Type an issue/volume name"
                            />
                          </div>

                          <Button variant="primary" type="submit" className="min-w-fit rounded-l-none">
                            Search DC++
                            <img
                              src="/src/client/assets/img/airdcpp_logo.svg"
                              alt=""
                              className="h-5 w-5"
                            />
                          </Button>
                        </div>
                      </div>
                    );
                  }}
                </Field>
              </form>
            )}
          />
        ) : (
          <article
            role="alert"
            className="mt-4 rounded-lg text-sm max-w-screen-md border-s-4 border-yellow-500 bg-yellow-50 p-4 dark:border-s-4 dark:border-yellow-600 dark:bg-yellow-300 dark:text-slate-600"
          >
            No AirDC++ hub configured. Please configure it in{" "}
            <code>Settings &gt; AirDC++ &gt; Hubs</code>.
          </article>
        )}
      </div>
      {/* configured hub */}
      {!isEmpty(hubs?.data) && (
        <Badge size="sm" tone="success" icon="icon-[solar--server-2-bold-duotone]"><span className="break-all">{hubs && hubs?.data[0].hub_url}</span></Badge>
      )}

      {/* AirDC++ search instance details */}
      {!isNil(airDCPPSearchInstance) &&
        !isEmpty(airDCPPSearchInfo) &&
        !isNil(hubs) && (
          <div className="flex flex-row gap-3 my-5 font-hasklig">
            <div className="block max-w-sm h-fit p-6 text-sm bg-white border border-slate-200 rounded-lg shadow dark:bg-slate-400 dark:border-slate-700">
              <dl>
                <dt>
                  <div className="mb-1">
                    {hubs?.data.map((value: HubData, idx: number) => (
                      <Badge key={idx} size="sm" icon="icon-[solar--server-bold-duotone]" className="mr-1">
                        {value.identity.name}
                      </Badge>
                    ))}
                  </div>
                </dt>

                <dt>
                  Query:
                  <span>
                    {airDCPPSearchInfo.query?.pattern}
                  </span>
                </dt>
                <dd>
                  Extensions:
                  <span>
                    {airDCPPSearchInfo.query?.extensions.join(", ")}
                  </span>
                </dd>
                <dd>
                  File type:
                  <span>
                    {airDCPPSearchInfo.query?.file_type}
                  </span>
                </dd>
              </dl>
            </div>
            <div className="block max-w-sm p-6 h-fit text-sm bg-white border border-slate-200 rounded-lg shadow dark:bg-slate-400 dark:border-slate-700">
              <dl>
                <dt>Search Instance: {airDCPPSearchInstance.id}</dt>
                <dt>Owned by {airDCPPSearchInstance.owner}</dt>
                <dd>Expires in: {airDCPPSearchInstance.expires_in}</dd>
              </dl>
            </div>
          </div>
        )}

      {/* AirDC++ results */}
      <div>
        {!isNil(airDCPPSearchResults) && !isEmpty(airDCPPSearchResults) ? (
          <div className="overflow-x-auto max-w-full mt-6">
            <table className="w-full table-auto text-sm text-slate-900 dark:text-slate-100">
              <thead>
                <tr className="border-b border-slate-300 dark:border-slate-700">
                  <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                    Name
                  </th>
                  <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                    Type
                  </th>
                  <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                    Slots
                  </th>
                  <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {map(
                  airDCPPSearchResults,
                  ({ dupe, type, name, id, slots, users, size }, idx) => (
                    <tr
                      key={idx}
                      className={
                        !isNil(dupe)
                          ? "border-b border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-700"
                          : "border-b border-slate-200 dark:border-slate-700 text-sm"
                      }
                    >
                      {/* NAME */}
                      <td className="whitespace-nowrap px-3 py-3 text-slate-700 dark:text-slate-300 max-w-xs">
                        <p className="mb-2">
                          {/* TODO: Switch to Solar icon */}
                          {type.id === "directory" && (
                            <i className="mr-1"></i>
                          )}
                          {ellipsize(name, 45)}
                        </p>
                        <dl>
                          <dd>
                            <div className="inline-flex flex-wrap gap-1">
                              {!isNil(dupe) && (
                                <Badge size="sm" icon="icon-[solar--copy-bold-duotone]">Dupe</Badge>
                              )}
                              <Badge size="sm" icon="icon-[solar--user-rounded-bold-duotone]">{users.user.nicks}</Badge>
                              {users.user.flags.map((flag, idx) => (
                                <Badge size="sm" key={idx} icon="icon-[solar--tag-horizontal-bold-duotone]">{flag}</Badge>
                              ))}
                            </div>
                          </dd>
                        </dl>
                      </td>

                      {/* TYPE */}
                      <td className="px-2 py-3">
                        <Badge size="sm" icon="icon-[solar--zip-file-bold-duotone]">{type.str}</Badge>
                      </td>

                      {/* SLOTS */}
                      <td className="px-2 py-3">
                        <Badge size="sm" icon="icon-[solar--settings-minimalistic-bold-duotone]">{slots.total} slots; {slots.free} free</Badge>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-2 py-3">
                        <Button
                          variant="primary"
                          size="sm"
                          icon="icon-[solar--download-bold-duotone]"
                          onClick={() =>
                            download(
                              airDCPPSearchInstance.id ?? "",
                              id,
                              comicObjectId,
                              name,
                              size,
                              type,
                            )
                          }
                        >
                          Download
                        </Button>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div>
            <article
              role="alert"
              className="mt-4 rounded-lg text-sm max-w-screen-md border-s-4 border-blue-500 bg-blue-50 p-4 dark:border-s-4 dark:border-blue-600 dark:bg-blue-300 dark:text-slate-600"
            >
              <div>
                The default search term is an auto-detected title; you may need
                to change it to get better matches if the auto-detected one
                doesn't work.
              </div>
            </article>

            <article
              role="alert"
              className="mt-4 rounded-lg text-sm max-w-screen-md border-s-4 border-blue-500 bg-blue-50 p-4 dark:border-s-4 dark:border-blue-600 dark:bg-blue-300 dark:text-slate-600"
            >
              <div>
                Searching via <strong>AirDC++</strong> is still in{" "}
                <strong>alpha</strong>. Some searches may take arbitrarily long,
                or may not work at all. Searches from{" "}
                <code className="font-hasklig">ADCS</code> hubs are more
                reliable than <code className="font-hasklig">NMDCS</code> ones.
              </div>
            </article>
          </div>
        )}
      </div>
    </>
  );
};

export default AcquisitionPanel;
