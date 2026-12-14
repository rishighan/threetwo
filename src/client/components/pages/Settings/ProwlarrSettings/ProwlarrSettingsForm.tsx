import React from "react";
import { Form, Field } from "react-final-form";

interface ProwlarrSettingsFormProps {
  // Add props here if needed
}

export const ProwlarrSettingsForm = (_props: ProwlarrSettingsFormProps) => {
  const submitHandler = () => {};
  const initialData = {};
  return (
    <>
      Prowlarr Settings.
      <Form
        onSubmit={submitHandler}
        initialValues={initialData}
        render={({ handleSubmit }) => (
          <form>
            <article
              role="alert"
              className="mt-4 rounded-lg max-w-screen-md border-s-4 border-blue-500 bg-blue-50 p-4 dark:border-s-4 dark:border-blue-600 dark:bg-blue-300 dark:text-slate-600"
            >
              <div>
                <p>Configure Prowlarr integration here.</p>
                <p>
                  Note that you need a Prowlarr instance hosted and running to
                  configure the integration.
                </p>
                <p>
                  See{" "}
                  <a
                    className="underline"
                    href="http://airdcpp.net/docs/installation/installation.html"
                  >
                    here
                  </a>{" "}
                  for Prowlarr installation instructions for various platforms.
                </p>
              </div>
            </article>
          </form>
        )}
      />
    </>
  );
};

export default ProwlarrSettingsForm;
