import React, { ReactElement } from "react";
import { Form, Field, FieldRenderProps } from "react-final-form";
import arrayMutators from "final-form-arrays";
import { FieldArray } from "react-final-form-arrays";
import AsyncSelectPaginate from "../async-select/AsyncSelectPaginate";
import TextareaAutosize from "react-textarea-autosize";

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

/** Adapts react-final-form's Field render prop to TextareaAutosize. */
const TextareaAutosizeAdapter = ({ input, ...rest }: FieldRenderProps<any>) => (
  <TextareaAutosize {...input} {...rest} onChange={(value) => input.onChange(value)} />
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
            <div className="field">
              <div>
                <label className="label">Issue Details</label>
              </div>
              <div>
                <Field
                  name="issue_name"
                  component="input"
                  className="appearance-none w-full dark:bg-slate-400 bg-slate-100 h-10 rounded-md border-none text-slate-700 dark:text-slate-200 py-1 pr-7 pl-3 sm:leading-5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                  initialValue={data.name}
                  placeholder={"Issue Name"}
                />
              </div>
            </div>
            {/* Issue Number and year */}
            <div className="mt-4 flex flex-row gap-2">
              <div>
                <div className="text-sm">Issue Number</div>
                <Field
                  name="issue_number"
                  component="input"
                  className="dark:bg-slate-400 w-20 bg-slate-100 py-2 px-2 rounded-md border-slate-300 h-10 dark:text-slate-200 sm:leading-5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                  placeholder="Issue Number"
                />
                <p className="text-xs">Do not enter the first zero</p>
              </div>
              <div>
                <div className="text-sm">Issue Year</div>
                <Field
                  name="issue_year"
                  component="input"
                  className="dark:bg-slate-400 w-20 bg-slate-100 py-2 px-2 rounded-md border-slate-300 h-10 dark:text-slate-200 sm:leading-5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                />
              </div>

              <div>
                <div className="text-sm">Page Count</div>
                <Field
                  name="page_count"
                  component="input"
                  className="dark:bg-slate-400 w-20 bg-slate-100 py-2 px-2 rounded-md border-slate-300 h-10 dark:text-slate-200 sm:leading-5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                  placeholder="Page Count"
                />
              </div>
            </div>

            {/* Description */}
            <div className="mt-2">
              <label className="text-sm">Description</label>
              <Field
                name={"description"}
                className="dark:bg-slate-400 w-full min-h-24 bg-slate-100 py-2 px-2 rounded-md border-slate-300 h-10 dark:text-slate-200 sm:leading-5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-300"
                component={TextareaAutosizeAdapter}
                placeholder={"Description"}
              />
            </div>

            <hr />

            <div className="field">
              <div>
                <label className="label">Distributor Info</label>
              </div>
              <div>
                <div className="field">
                  <div className="field">
                    <p className="control">
                      <Field
                        name="distributor_sku"
                        component="input"
                        className="input"
                        placeholder="SKU"
                      />
                      {/* TODO: Switch to Solar icon */}
                      <span className="icon">
                        <i></i>
                      </span>
                    </p>
                  </div>
                </div>

                {/* UPC code */}
                <div className="field">
                  <p className="control">
                    <Field
                      name="upc_code"
                      component="input"
                      className="input"
                      placeholder="UPC Code"
                    />
                    {/* TODO: Switch to Solar icon */}
                    <span className="icon">
                      <i></i>
                    </span>
                  </p>
                </div>
              </div>
            </div>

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
                    <button
                      type="button"
                      className="button"
                      onClick={() => push("credits", undefined)}
                    >
                      Add credit
                    </button>
                    <button
                      type="button"
                      className="button"
                      onClick={() => pop("credits")}
                    >
                      Remove credit
                    </button>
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
