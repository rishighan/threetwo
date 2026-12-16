import React, { ReactElement } from "react";
import PropTypes from "prop-types";
import { Form, Field } from "react-final-form";
import { Link } from "react-router-dom";
import { Button, Icon } from "../../../ui/primitives";
import { Input } from "../../../ui/forms";

interface SearchBarProps {
  searchHandler: (values: Record<string, unknown>) => void;
}

export const SearchBar = (props: SearchBarProps): ReactElement => {
  const { searchHandler } = props;
  return (
    <Form
      onSubmit={searchHandler}
      initialValues={{}}
      render={({ handleSubmit, form, submitting, pristine, values }) => (
        <form onSubmit={handleSubmit} role="search">
          <Field name="search">
            {({ input, meta }) => {
              return (
                <div className="flex flex-row w-full max-w-md">
                  <div className="relative flex flex-1">
                    <Icon icon="icon-[solar--magnifer-bold-duotone]" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                    <Input
                      {...input}
                      aria-label="Search library"
                      className="rounded-r-none pl-10"
                      type="text"
                      id="search"
                      placeholder="Type an issue/volume name"
                    />
                  </div>

                  <Button variant="primary" type="submit" className="rounded-l-none">
                    Search
                  </Button>
                </div>
              );
            }}
          </Field>
        </form>
      )}
    />
  );
};

export default SearchBar;
