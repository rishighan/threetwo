import React, { useRef, useState, Dispatch, SetStateAction } from "react";
import { format } from "date-fns";
import FocusTrap from "focus-trap-react";
import { useFloating, offset, flip, autoUpdate } from "@floating-ui/react-dom";
import { Button } from "../primitives";
import { DayCalendar, calendarPopoverClassName } from "../forms/DayCalendar";

interface DatePickerDialogProps {
  setter: Dispatch<SetStateAction<string>>;
  apiAction?: () => void;
  inputValue?: string;
}

export const DatePickerDialog = (props: DatePickerDialogProps) => {
  const { setter, apiAction } = props;
  const [selected, setSelected] = useState<Date>();
  const [isPopperOpen, setIsPopperOpen] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const { refs, floatingStyles, strategy, update } = useFloating({
    placement: "bottom-end",
    middleware: [offset(10), flip()],
    strategy: "absolute",
  });

  const closePopper = () => {
    setIsPopperOpen(false);
    buttonRef.current?.focus();
  };

  const handleButtonClick = () => {
    setIsPopperOpen(true);
    if (refs.reference.current && refs.floating.current) {
      autoUpdate(refs.reference.current, refs.floating.current, update);
    }
  };

  const handleDaySelect = (date: Date | undefined) => {
    setSelected(date);
    if (date) {
      setter(format(date, "yyyy/MM/dd"));
      apiAction?.();
      closePopper();
    } else {
      setter("");
    }
  };

  return (
    <div>
      <div ref={refs.setReference}>
        <Button
          ref={buttonRef}
          type="button"
          variant="primary"
          size="sm"
          aria-label="Pick a date"
          onClick={handleButtonClick}
          className="mb-2"
        >
          Pick a date
        </Button>
      </div>
      {isPopperOpen && (
        <FocusTrap
          active
          focusTrapOptions={{
            initialFocus: false,
            allowOutsideClick: true,
            clickOutsideDeactivates: true,
            onDeactivate: closePopper,
            fallbackFocus: buttonRef.current || undefined,
          }}
        >
          <div
            ref={refs.setFloating}
            style={{ ...floatingStyles, zIndex: 999 }}
            className={calendarPopoverClassName}
            role="dialog"
            aria-label="DayPicker calendar"
          >
            <DayCalendar
              autoFocus
              mode="single"
              defaultMonth={selected}
              selected={selected}
              onSelect={handleDaySelect}
            />
          </div>
        </FocusTrap>
      )}
    </div>
  );
};

export default DatePickerDialog;
