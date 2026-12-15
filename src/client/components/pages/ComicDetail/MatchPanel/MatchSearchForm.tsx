/**
 * @fileoverview MatchSearchForm Component
 * 
 * Unified search form for manual metadata searches across all sources.
 * Provides fields for series name, issue number, and publication year.
 * 
 * @module components/ComicDetail/MatchPanel/MatchSearchForm
 */

import React, { useCallback } from "react";
import { Form, Field } from "react-final-form";
import type { ValidationErrors } from "final-form";
import type { MatchSearchFormProps, SearchFormValues, MetadataSource } from "./types";
import { useMatchSource } from "./hooks";
import { Button } from "../../../ui/primitives";
import { Field as FormField, Input } from "../../../ui/forms";

// ─────────────────────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Source-specific form labels and placeholders.
 */
const getFormLabels = (source: MetadataSource) => {
  switch (source) {
    case "comicvine":
      return {
        nameLabel: "Issue Name",
        namePlaceholder: "Type the issue name",
        buttonText: "Search",
      };
    case "gcd":
      return {
        nameLabel: "Series Name",
        namePlaceholder: "Type the series name",
        buttonText: "Search GCD",
        buttonIcon: "icon-[solar--database-bold-duotone]",
      };
    case "metron":
      return {
        nameLabel: "Series Name",
        namePlaceholder: "Type the series name",
        buttonText: "Search",
      };
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Unified search form for manual metadata searches.
 * 
 * This form allows users to manually search for comic metadata when
 * auto-matching doesn't find suitable results. It provides fields for:
 * - Series/Issue name
 * - Issue number
 * - Publication year
 * 
 * @param props - Component props
 * @param props.source - Metadata source (affects labels and button text)
 * @param props.onSearch - Callback fired when form is submitted
 * @param props.initialValues - Optional initial form values
 * 
 * @example
 * ```tsx
 * <MatchSearchForm
 *   source="gcd"
 *   onSearch={(values) => searchGCD(values)}
 *   initialValues={{ issueName: "Spider-Man", issueNumber: "1" }}
 * />
 * ```
 */
export const MatchSearchForm: React.FC<MatchSearchFormProps> = ({
  source,
  onSearch,
  initialValues,
}) => {
  const config = useMatchSource(source);
  const labels = getFormLabels(source);
  
  const onSubmit = useCallback((values: SearchFormValues) => {
    onSearch(values);
  }, [onSearch]);
  
  const validate = (_values: SearchFormValues): ValidationErrors | undefined => {
    return undefined;
  };
  
  return (
    <Form
      onSubmit={onSubmit}
      validate={validate}
      initialValues={initialValues}
      render={({ handleSubmit }) => (
        <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
          {/* Series/Issue name field */}
          <Field name="issueName">
            {(props) => (
              <FormField label={labels.nameLabel}>
                {(wiring) => <Input {...props.input} {...wiring} placeholder={labels.namePlaceholder} />}
              </FormField>
            )}
          </Field>

          {/* Number and year row */}
          <div className="flex flex-wrap items-end gap-4">
            {/* Issue number field */}
            <div className="w-28">
              <Field name="issueNumber">
                {(props) => (
                  <FormField label="Issue Number">
                    {(wiring) => <Input {...props.input} {...wiring} placeholder="#" inputMode="numeric" />}
                  </FormField>
                )}
              </Field>
            </div>

            {/* Year field */}
            <div className="w-24">
              <Field name="issueYear">
                {(props) => (
                  <FormField label="Year">
                    {(wiring) => <Input {...props.input} {...wiring} placeholder="1984" inputMode="numeric" />}
                  </FormField>
                )}
              </Field>
            </div>

            {/* Search button */}
            <div>
              <Button variant="primary" type="submit" icon={labels.buttonIcon || undefined}>
                {labels.buttonText}
              </Button>
            </div>
          </div>
        </form>
      )}
    />
  );
};

export default MatchSearchForm;
