import React, { ReactElement } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { LIBRARY_SERVICE_BASE_URI } from "../../../constants/endpoints";
import { SectionHeading } from "../../ui/primitives";
import { border, text, type } from "../../ui/foundations";

export const ServiceStatuses = (): ReactElement => {
  const { data } = useQuery({
    queryKey: ["serviceStatus"],
    queryFn: async () =>
      axios({ url: `${LIBRARY_SERVICE_BASE_URI}/getHealthInformation`, method: "GET" }),
  });
  const serviceStatus = data?.data;
  return (
    <div>
      <div className="mt-4">
        <SectionHeading>Core Services</SectionHeading>
        <p className={`-mt-2 mb-3 ${type.body} ${text.muted}`}>Statuses for core services</p>
      </div>
      <pre className={`overflow-x-auto rounded-lg border p-3 ${type.code} ${type.label} ${border.base} ${text.secondary}`}>{JSON.stringify(serviceStatus, null, 2)}</pre>
    </div>
  );
};
