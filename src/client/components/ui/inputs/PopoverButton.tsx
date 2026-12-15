import React, { ReactNode, useState } from "react";
import { useFloating, offset, flip } from "@floating-ui/react-dom";
import { useTranslation } from "react-i18next";
import "../../../shared/utils/i18n.util"; // Ensure you import your i18n configuration
import { Button } from "../primitives";

interface PopoverButtonProps {
  content: ReactNode;
  clickHandler: () => void;
}

const PopoverButton = ({ content, clickHandler }: PopoverButtonProps) => {
  const [isVisible, setIsVisible] = useState(false);
  // Use destructuring to obtain the reference and floating setters, among other values.
  const { x, y, refs, strategy, floatingStyles } = useFloating({
    placement: "right",
    middleware: [offset(8), flip()],
    strategy: "absolute",
  });
  const { t } = useTranslation();
  return (
    <div>
      {/* Apply the reference setter directly to the ref prop */}
      <Button
        ref={refs.setReference}
        variant="primary"
        icon="icon-[solar--add-square-bold-duotone]"
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
        aria-describedby="popover"
        onClick={clickHandler}
      >
        Mark as Wanted
      </Button>
      {isVisible && (
        <div
          ref={refs.setFloating} // Apply the floating setter directly to the ref prop
          style={floatingStyles}
          className="text-sm bg-slate-400 p-2 rounded-md"
          role="tooltip"
        >
          {content}
        </div>
      )}
    </div>
  );
};

export default PopoverButton;
