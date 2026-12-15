import React, { ReactElement } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../primitives";

type IHeaderProps = {
  headerContent: string;
  subHeaderContent: ReactElement | string;
  iconClassNames: string;
  link?: string;
};

export const Header = (props: IHeaderProps): ReactElement => {
  return (
    <div className="mt-7">
      <div>
        {props.link ? (
          <Link to={props.link}>
            <span className="text-xl">
              <span className="underline">
                {props.headerContent}{" "}
                <Icon icon="icon-[solar--arrow-right-up-bold-duotone]" size="sm" />
              </span>
            </span>
          </Link>
        ) : (
          <div className="text-xl">{props.headerContent}</div>
        )}
        <p>{props.subHeaderContent}</p>
      </div>
    </div>
  );
};

export default Header;
