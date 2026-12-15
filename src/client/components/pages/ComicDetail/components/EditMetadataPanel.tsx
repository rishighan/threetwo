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
          <form onSubmit={handleSubmit}>
            {/* Issue Name */}
            <Field name="issue_name" initialValue={data.name}>
              {({ input }) => (
                <FormField label="Issue Details">
                  {(wiring) => <Input {...input} {...wiring} placeholder={"Issue Name"} />}
                </FormField>
              )}
            </Field>
            {/* Issue Number and year */}
            <div className="mt-4 flex flex-row gap-2">
              <div className="w-32">
                <Field name="issue_number">
                  {({ input }) => (
                    <FormField label="Issue Number" help="Do not enter the first zero">
                      {(wiring) => <Input {...input} {...wiring} placeholder="Issue Number" />}
                    </FormField>
                  )}
                </Field>
              </div>
              <div className="w-32">
                <Field name="issue_year">
                  {({ input }) => (
                    <FormField label="Issue Year">
                      {(wiring) => <Input {...input} {...wiring} />}
                    </FormField>
                  )}
                </Field>
              </div>

              <div className="w-32">
                <Field name="page_count">
                  {({ input }) => (
                    <FormField label="Page Count">
                      {(wiring) => <Input {...input} {...wiring} placeholder="Page Count" />}
                    </FormField>
                  )}
                </Field>
              </div>
            </div>

            {/* Description */}
            <div className="mt-2">
              <Field name={"description"}>
                {({ input }) => (
                  <FormField label="Description">
                    {(wiring) => (
                      <TextareaAutosize
                        {...input}
                        {...wiring}
                        className={textAreaClassName(false, "min-h-24")}
                        placeholder={"Description"}
                      />
                    )}
                  </FormField>
                )}
              </Field>
            </div>

            <hr />

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">Distributor Info</legend>
              <Field name="distributor_sku">
                {({ input }) => (
                  <FormField label="SKU">
                    {(wiring) => <Input {...input} {...wiring} placeholder="SKU" />}
                  </FormField>
                )}
              </Field>

              {/* UPC code */}
              <Field name="upc_code">
                {({ input }) => (
                  <FormField label="UPC Code">
                    {(wiring) => <Input {...input} {...wiring} placeholder="UPC Code" />}
                  </FormField>
                )}
              </Field>
            </fieldset>

            <hr />

            {/* Publisher */}
            <div className="field">
              <div>
                <label className="label">Publisher</label>
              </div>
              <div>
                <div className="field">
                  <p className="control">
                    <Field
                      name={"publisher"}
                      component={AsyncSelectPaginateAdapter}
                      placeholder={
                        /* TODO: Switch to Solar icon */
                        <div>
                          <i className="mr-2"></i> Publisher
                        </div>
                      }
                      metronResource={"publisher"}
                    />
                  </p>
                </div>
              </div>
            </div>

            {/* Arc */}
            <div className="field">
              <div>
                <label className="label">Story Arc</label>
              </div>
              <div>
                <div className="field">
                  <p className="control">
                    <Field
                      name={"story_arc"}
                      component={AsyncSelectPaginateAdapter}
                      placeholder={
                        /* TODO: Switch to Solar icon */
                        <div>
                          <i className="mr-2"></i> Story Arc
                        </div>
                      }
                      metronResource={"arc"}
                    />
                  </p>
                </div>
              </div>
            </div>

            {/* series */}
            <div className="field">
              <div>
                <label className="label">Series</label>
              </div>
              <div>
                <div className="field">
                  <p className="control">
                    <Field
                      name={"series"}
                      component={AsyncSelectPaginateAdapter}
                      placeholder={
                        /* TODO: Switch to Solar icon */
                        <div>
                          <i className="mr-2"></i> Series
                        </div>
                      }
                      metronResource={"series"}
                    />
                  </p>
                </div>
              </div>
            </div>

            <hr />

            {/* team credits */}
            <div className="field">
              <div>
                <label className="label">Team Credits</label>
              </div>
              <div className="mt-4">
                <div className="field">
                  <div className="buttons">
                    <Button size="sm" onClick={() => push("credits", undefined)}>
                      Add credit
                    </Button>
                    <Button size="sm" onClick={() => pop("credits")}>
                      Remove credit
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <FieldArray name="credits">
              {({ fields }) =>
                fields.map((name, index) => (
                  <div className="field" key={name}>
                    <div>
                      <label></label>
                    </div>
                    <div>
                      <div className="field">
                        <p className="control">
                          <Field
                            name={`${name}.creator`}
                            component={AsyncSelectPaginateAdapter}
                            placeholder={
                              /* TODO: Switch to Solar icon */
                              <div>
                                <i></i> Creator
                              </div>
                            }
                            metronResource={"creator"}
                          />
                        </p>
                      </div>

                      <div className="field">
                        <p className="control">
                          <Field
                            name={`${name}.role`}
                            metronResource={"role"}
                            placeholder={
                              /* TODO: Switch to Solar icon */
                              <div>
                                <i></i> Role
                              </div>
                            }
                            component={AsyncSelectPaginateAdapter}
                          />
                        </p>
                      </div>
                      {/* TODO: Switch to Solar icon */}
                      <span
                        className="icon mt-2"
                        onClick={() => fields.remove(index)}
                        style={{ cursor: "pointer" }}
                      >
                        <i></i>
                      </span>
                    </div>
                  </div>
                ))
              }
            </FieldArray>
          </form>
        )}
      />
    </>
  );
};

export default EditMetadataPanel;
