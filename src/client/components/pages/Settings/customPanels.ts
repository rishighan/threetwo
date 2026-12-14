import type { ComponentType } from "react";
import { AirDCPPHubsForm } from "./AirDCPPSettings/AirDCPPHubsForm";
import { SystemSettingsForm } from "./SystemSettings/SystemSettingsForm";
import { ReconciliationPanel } from "./ReconciliationPanel";
import { ServiceStatuses } from "../ServiceStatuses/ServiceStatuses";

export interface CustomPanel {
  id: string;
  section: string;
  label: string;
  Component: ComponentType;
}

/** Panels that are not plain registry groups.  */
export const CUSTOM_PANELS: CustomPanel[] = [
  { id: "Acquisition/AirDC++/Hubs", section: "Acquisition", label: "AirDC++ Hubs", Component: AirDCPPHubsForm },
  { id: "Metadata sources/Reconciliation", section: "Metadata sources", label: "Reconciliation", Component: ReconciliationPanel },
  { id: "System/Flush DB", section: "System", label: "Flush DB", Component: SystemSettingsForm },
  { id: "System/Service Status", section: "System", label: "Service Status", Component: ServiceStatuses },
];
