import React, { ReactElement } from "react";
import { Form, Field } from "react-final-form";
import { hostNameValidator } from "../../../../shared/utils/validator.utils";
import { isEmpty } from "lodash";
import { Button } from "../../primitives";
import { Field as FormField, Input, Select } from "../../forms";

interface ConnectionFormProps {
  initialData?: Record<string, unknown>;
  submitHandler: (values: Record<string, unknown>) => void;
  formHeading: string;
}

export const ConnectionForm = ({
  initialData,
  submitHandler,
  formHeading,
}: ConnectionFormProps): ReactElement => {
  return (
    <>
      <Form
        onSubmit={submitHandler}
        initialValues={initialData}
        render={({ handleSubmit }) => (
          <form onSubmit={handleSubmit} className="mt-10">
            <h2 className="text-xl">{formHeading}</h2>
            <article
              role="alert"
              className="mt-4 rounded-lg max-w-screen-md border-s-4 border-blue-500 bg-blue-50 p-4 dark:border-s-4 dark:border-blue-600 dark:bg-blue-300 dark:text-slate-600"
            >
              <div>
                <p>Configure your AirDC++ client connection here.</p>
                <p>
                  Note that you need an instance of AirDC++ already running to
                  use this form to connect to it.
                </p>
                <p>
                  See{" "}
                  <a
                    className="underline"
                    href="http://airdcpp.net/docs/installation/installation.html"
                  >
                    here
                  </a>{" "}
                  for AirDC++ installation instructions for various platforms.
                </p>
              </div>
            </article>

            <span className="flex items-center mt-6">
              <span className="text-xl text-slate-500 dark:text-slate-200 pr-5">
                Configure Connection
              </span>
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-400"></span>
            </span>

            <div className="mt-4 flex flex-row gap-4">
              {/* protocol */}
              <div className="w-36">
                <Field name="protocol">
                  {({ input }) => (
                    <FormField label="Protocol">
                      {(wiring) => (
                        <Select {...input} {...wiring}>
                          <option>Protocol</option>
                          <option value="http">http://</option>
                          <option value="https">https://</option>
                        </Select>
                      )}
                    </FormField>
                  )}
                </Field>
              </div>
              {/* hostname */}
              <Field name="hostname" validate={hostNameValidator}>
                {({ input, meta }) => (
                  <FormField label="Hostname" error={meta.error && meta.touched ? meta.error : undefined}>
                    {(wiring) => <Input {...input} {...wiring} type="text" placeholder="Hostname" />}
                  </FormField>
                )}
              </Field>

              {/* port */}
              <div className="w-28">
                <Field name="port">
                  {({ input }) => (
                    <FormField label="Port">
                      {(wiring) => <Input {...input} {...wiring} placeholder="Port" />}
                    </FormField>
                  )}
                </Field>
              </div>
            </div>

            <div className="mt-5 flex flex-row gap-4">
              <Field name="username">
                {({ input }) => (
                  <FormField label="Username">
                    {(wiring) => (
                      <div className="relative">
                        <Input {...input} {...wiring} placeholder="Username" className="pl-10" />
                        <i
                          aria-hidden="true"
                          className="icon-[solar--user-bold-duotone] pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-slate-400"
                        />
                      </div>
                    )}
                  </FormField>
                )}
              </Field>
              <Field name="password" type="password">
                {({ input }) => (
                  <FormField label="Password">
                    {(wiring) => (
                      <div className="relative">
                        <Input {...input} {...wiring} type="password" placeholder="Password" className="pl-10" />
                        <i
                          aria-hidden="true"
                          className="icon-[solar--lock-password-bold-duotone] pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-slate-400"
                        />
                      </div>
                    )}
                  </FormField>
                )}
              </Field>
            </div>
            <div className="flex flex-row gap-2">
              <Button
                variant="primary"
                type="submit"
                icon="icon-[solar--diskette-bold-duotone]"
                className="sm:mt-5"
              >
                {!isEmpty(initialData) ? "Update" : "Save"}
              </Button>

              <Button variant="danger" type="submit" className="sm:mt-5">
                {!isEmpty(initialData) && "Delete"}
              </Button>
            </div>
          </form>
        )}
      />
    </>
  );
};
