import React from "react";
import { render, screen } from "@testing-library/react";
import axios from "axios";
import ProwlarrSettingsForm from "../ProwlarrSettings/ProwlarrSettingsForm";

jest.mock("axios", () => ({
  __esModule: true,
  default: jest.fn(() => Promise.resolve({ data: {} })),
}));

describe("ProwlarrSettingsForm", () => {
  it("renders without calling the network", () => {
    render(<ProwlarrSettingsForm />);
    expect(screen.getByText(/Prowlarr Settings/)).toBeInTheDocument();
    expect(axios).not.toHaveBeenCalled();
  });
});
