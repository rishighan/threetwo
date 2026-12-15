import { isUndefined } from "lodash";
import React, { ReactElement } from "react";
import { Badge, Icon, PublisherLogo } from "../../../ui/primitives";

export const ComicInfoXML = (data: { json: any }): ReactElement => {
  const { json } = data;
  return (
    <div className="flex w-3/4">
      <dl className="dark:bg-yellow-600 bg-yellow-200 p-3 rounded-lg w-full">
        <dt>
          <p className="text-lg">{json.series?.[0]}</p>
        </dt>
        <dd className="text-sm">
          published by{" "}
          <span className="underline">
            {json.publisher?.[0] && <PublisherLogo name={json.publisher[0]} size="sm" className="text-slate-900" />}
            <Icon icon="icon-[solar--arrow-right-up-outline]" size="inline" />
          </span>
        </dd>
        <span className="inline-flex flex-row gap-2">
          {/* Issue number */}
          {!isUndefined(json.number) && (
            <dd className="my-2">
              <Badge icon="icon-[solar--hashtag-bold-duotone]" glyph="sm">{parseInt(json.number[0], 10)}</Badge>
            </dd>
          )}
          {/* Genre */}
          {!isUndefined(json.genre) && (
            <dd className="my-2">
              <Badge icon="icon-[solar--sticker-smile-circle-bold-duotone]">{json.genre[0]}</Badge>
            </dd>
          )}
        </span>

        <dd className="my-1">
          {/* Summary */}
          {!isUndefined(json.summary) && (
            <span className="text-slate-500 dark:text-slate-900">
              {json.summary[0]}
            </span>
          )}
        </dd>
        {!isUndefined(json.notes) && (
          <dd>
            {/* Notes */}
            <span className="text-sm text-slate-500 dark:text-slate-900">
              {json.notes[0]}
            </span>
          </dd>
        )}
      </dl>
    </div>
  );
};

export default ComicInfoXML;
