import React, { ReactElement } from "react";
import { Form, Field, FieldRenderProps } from "react-final-form";
import arrayMutators from "final-form-arrays";
import { FieldArray } from "react-final-form-arrays";
import AsyncSelectPaginate from "../async-select/AsyncSelectPaginate";
import TextareaAutosize from "react-textarea-autosize";
import { Button } from "../../../ui/primitives";
import { Field as FormField, Input, textAreaClassName } from "../../../ui/forms";

interface EditMetadataPanelProps {
  data: {
    name?: string | null;
    [key: string]: any;
  };
}

/** Adapts react-final-form's Field render prop to AsyncSelectPaginate. */
const AsyncSelectPaginateAdapter = ({ input, ...rest }: FieldRenderProps<any>) => (
  <AsyncSelectPaginate {...input} {...rest} onChange={(value) => input.onChange(value)} />
);

/** Sliding panel form for manually editing comic metadata fields. */
export const EditMetadataPanel = ({ data }: EditMetadataPanelProps): ReactElement => {
  const onSubmit = async () => {};

  return (
    <>
      <Form
        onSubmit={onSubmit}
        mutators={{ ...arrayMutators }}
        render={({
          handleSubmit,
          form: {
            mutators: { push, pop },
          },
        }) => (
          <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
            {/* Issue Name */}
            <Field name="issue_name" initialValue={data.name}>
              {({ input }) => (
                <FormField label="Issue Details">
                  {(wiring) => <Input {...input} {...wiring} placeholder="Issue name" />}
                </FormField>
              )}
            </Field>
            {/* Issue Number, year and page count: compact */}
            <div className="flex flex-wrap items-start gap-4">
              <div className="w-36">
                <Field name="issue_number">
                  {({ input }) => (
                    <FormField label="Issue Number" help="Do not enter the first zero">
                      {(wiring) => <Input {...input} {...wiring} />}
                    </FormField>
                  )}
                </Field>
              </div>
              <div className="w-32">
                <Field name="issue_year">
                  {({ input }) => (
                    <FormField label="Issue Year">
                      {(wiring) => <Input {...input} {...wiring} inputMode="numeric" />}
                    </FormField>
                  )}
                </Field>
              </div>
              <div className="w-32">
                <Field name="page_count">
                  {({ input }) => (
                    <FormField label="Page Count">
                      {(wiring) => <Input {...input} {...wiring} inputMode="numeric" />}
                    </FormField>
                  )}
                </Field>
              </div>
            </div>

            {/* Description */}
            <Field name="description">
              {({ input }) => (
                <FormField label="Description">
                  {(wiring) => (
                    <TextareaAutosize {...input} {...wiring} className={textAreaClassName(false, "min-h-24")} />
                  )}
                </FormField>
              )}
            </Field>

            <hr className="border-slate-200 dark:border-slate-700" />

            <fieldset className="space-y-4">
              <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Distributor Info</legend>
              <Field name="distributor_sku">
                {({ input }) => (
                  <FormField label="SKU">{(wiring) => <Input {...input} {...wiring} />}</FormField>
                )}
              </Field>
              <Field name="upc_code">
                {({ input }) => (
                  <FormField label="UPC Code">{(wiring) => <Input {...input} {...wiring} />}</FormField>
                )}
              </Field>
            </fieldset>

            <hr className="border-slate-200 dark:border-slate-700" />

            {/* Publisher, arc, series: searchable Metron lookups */}
            <FormField label="Publisher">
              {(wiring) => (
                <Field name="publisher" component={AsyncSelectPaginateAdapter} inputId={wiring.id} placeholder="Search publishers" metronResource="publisher" />
              )}
            </FormField>
            <FormField label="Story Arc">
              {(wiring) => (
                <Field name="story_arc" component={AsyncSelectPaginateAdapter} inputId={wiring.id} placeholder="Search story arcs" metronResource="arc" />
              )}
            </FormField>
            <FormField label="Series">
              {(wiring) => (
                <Field name="series" component={AsyncSelectPaginateAdapter} inputId={wiring.id} placeholder="Search series" metronResource="series" />
              )}
            </FormField>

            <hr className="border-slate-200 dark:border-slate-700" />

            {/* Team credits */}
            <fieldset className="space-y-4">
              <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Team Credits</legend>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => push("credits", undefined)}>
                  Add credit
                </Button>
                <Button size="sm" onClick={() => pop("credits")}>
                  Remove credit
                </Button>
              </div>
              <FieldArray name="credits">
                {({ fields }) =>
                  fields.map((name, index) => (
                    <div key={name} className="space-y-4 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                      <FormField label="Creator">
                        {(wiring) => (
                          <Field name={`${name}.creator`} component={AsyncSelectPaginateAdapter} inputId={wiring.id} placeholder="Search creators" metronResource="creator" />
                        )}
                      </FormField>
                      <FormField label="Role">
                        {(wiring) => (
                          <Field name={`${name}.role`} component={AsyncSelectPaginateAdapter} inputId={wiring.id} placeholder="Search roles" metronResource="role" />
                        )}
                      </FormField>
                      <Button size="sm" variant="ghost" aria-label={`Remove credit ${index + 1}`} onClick={() => fields.remove(index)}>
                        Remove
                      </Button>
                    </div>
                  ))
                }
              </FieldArray>
            </fieldset>
          </form>
        )}
      />
    </>
  );
};

export default EditMetadataPanel;
