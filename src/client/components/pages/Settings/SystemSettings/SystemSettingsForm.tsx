import React, { ReactElement } from "react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { LIBRARY_SERVICE_BASE_URI } from "../../../../constants/endpoints";
import { Button, SectionHeading } from "../../../ui/primitives";
import { status, text } from "../../../ui/foundations";

const code = "font-hasklig text-xs";

export const SystemSettingsForm = (): ReactElement => {
  const { mutate: flushDb, isPending } = useMutation({
    mutationFn: async () => {
      await axios({
        url: `${LIBRARY_SERVICE_BASE_URI}/flushDb`,
        method: "POST",
      });
    },
  });

  return (
    <div className="space-y-4">
      <div>
        <SectionHeading>Flush DB and Temporary Folders</SectionHeading>
        <p className={`-mt-1 text-sm ${text.muted}`}>
          If you are encountering issues, start over using this functionality.
        </p>
      </div>
      <article className={`rounded-lg px-4 py-3 text-sm ${status.danger}`}>
        <p className="flex items-center gap-2 font-medium">
          <i aria-hidden="true" className="icon-[solar--danger-triangle-bold-duotone] h-4 w-4 shrink-0" />
          Flushing and resetting will clear out:
        </p>
        <p className="mt-1 text-xs">(This action is irreversible)</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>The mongo collection that holds library metadata</li>
          <li>
            Your <code className={code}>USERDATA_DIRECTORY</code> which includes <code className={code}>covers</code>,{" "}
            <code className={code}>temporary</code> and <code className={code}>expanded</code> subfolders.
          </li>
          <li>
            Your <code className={code}>Elasticsearch indices</code>
          </li>
        </ol>
      </article>

      <article className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${status.info}`}>
        <i aria-hidden="true" className="icon-[solar--info-circle-bold-duotone] h-4 w-4 shrink-0" />
        Your comic book files are not touched, and your settings will remain intact.
      </article>

      <Button variant="danger" icon="icon-[solar--trash-bin-trash-bold-duotone]" loading={isPending} onClick={() => flushDb()}>
        Flush DB & Temporary Folders
      </Button>
    </div>
  );
};

export default SystemSettingsForm;
