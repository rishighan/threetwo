import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { ValueCard } from "../proposed/ValueCard";
import { Description, Row, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/ValueCard", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

const Picker = () => {
  const [chosen, setChosen] = useState<string | null>("comicvine");
  return (
    <div className="grid w-[36rem] grid-cols-3 gap-2">
      <ValueCard source="CV" sourceLabel="ComicVine" selected={chosen === "comicvine"} onSelect={() => setChosen("comicvine")}>
        I Am Bane
      </ValueCard>
      <ValueCard source="Metron" sourceLabel="Metron" selected={chosen === "metron"} onSelect={() => setChosen("metron")}>
        Bane
      </ValueCard>
      <ValueCard source="XML" sourceLabel="ComicInfo.xml" selected={chosen === "comicInfo"} onSelect={() => setChosen("comicInfo")}>
        Batman 012
      </ValueCard>
    </div>
  );
};

export const Default: Story = {
  render: () => (
    <>
      <Description>
        One selectable candidate value from one source, in a single-choice set (the reconciler&apos;s per-source
        alternates). Quiet by default; the chosen card gets a slate ring and a check. Not used in app code until approved.
      </Description>
      <Row label="Interactive set (selected + alternates)">
        <Picker />
      </Row>
      <Row label="Alternate">
        <div className="w-44">
          <ValueCard source="Metron" sourceLabel="Metron">012</ValueCard>
        </div>
      </Row>
      <Row label="Selected">
        <div className="w-44">
          <ValueCard source="CV" sourceLabel="ComicVine" selected>12</ValueCard>
        </div>
      </Row>
      <Row label="Conflict (no value chosen in the set yet)">
        <div className="grid w-[24rem] grid-cols-2 gap-2">
          <ValueCard source="CV" sourceLabel="ComicVine" conflict>DC Comics</ValueCard>
          <ValueCard source="Metron" sourceLabel="Metron" conflict>DC</ValueCard>
        </div>
      </Row>
      <Row label="Disabled">
        <div className="w-44">
          <ValueCard source="GCD" sourceLabel="Grand Comics Database" disabled>Batman</ValueCard>
        </div>
      </Row>
      <Row label="Long text">
        <div className="w-64">
          <ValueCard source="CV" sourceLabel="ComicVine" longText>
            Bane breaks the Bat in a story that reshapes Gotham for a generation, told across a sprawling event.
          </ValueCard>
        </div>
      </Row>
    </>
  ),
};
