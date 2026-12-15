import React, { ReactElement } from "react";
import PropTypes from "prop-types";
import { Form, Field } from "react-final-form";
import { Link } from "react-router-dom";
import { Button } from "../../../ui/primitives";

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
        <form onSubmit={handleSubmit}>
          <Field name="search">
            {({ input, meta }) => {
              return (
                <div className="flex flex-row w-[28rem]">
                  <div className="flex flex-row bg-slate-300 dark:bg-slate-500 rounded-l-lg p-2 flex-1">
                    <div className="w-10 text-slate-400">
                      <i className="icon-[solar--magnifer-bold-duotone] h-7 w-7" />
                    </div>

                    <input
                      {...input}
                      className="bg-slate-300 dark:bg-slate-500 outline-none text-lg text-slate-700 flex-1"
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
