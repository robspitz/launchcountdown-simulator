import { useEffect, useRef, useState } from "react";
import { Download, FileText, LoaderCircle } from "lucide-react";
import { buildPlaybook } from "@/game/playbook";
import type { Setup } from "@/game/types";
import { deliverFile, downloadBlob } from "@/lib/download";
import { PLAYBOOK_FILENAME, makePlaybookPdf } from "@/lib/playbook-pdf";
import { cn } from "@/lib/utils";

/**
 * Builds the playbook PDF in the browser. On a computer the file downloads as soon as it is
 * ready; on a phone a second tap opens the share sheet, which needs a fresh tap to be allowed.
 */
export function PlaybookButton({
  setup,
  ticked,
  launchDate,
  placement,
  label,
  className,
}: {
  setup: Setup;
  ticked: string[];
  launchDate: string;
  placement: "plan" | "report";
  label: string;
  className?: string;
}) {
  const [state, setState] = useState<"idle" | "building" | "ready" | "failed">("idle");
  const file = useRef<Blob | null>(null);
  const inputs = `${setup.type}|${setup.weeks}|${setup.budget}|${launchDate}|${ticked.join(",")}`;

  // A change to the plan makes the last file stale.
  useEffect(() => {
    file.current = null;
    setState("idle");
  }, [inputs]);

  const track = () =>
    window.__lovableEvents?.track?.("project.playbook_downloaded", {
      placement,
      launch_type: setup.type,
      weeks: setup.weeks,
      tasks_ticked: ticked.length,
    });

  const onClick = async () => {
    if (state === "building") return;
    if (state === "ready" && file.current) {
      track();
      await deliverFile(file.current, PLAYBOOK_FILENAME);
      return;
    }
    setState("building");
    try {
      const blob = await makePlaybookPdf(buildPlaybook(setup, ticked, launchDate));
      file.current = blob;
      setState("ready");
      if (!matchMedia("(pointer: coarse)").matches) {
        track();
        downloadBlob(blob, PLAYBOOK_FILENAME);
      }
    } catch {
      setState("failed");
    }
  };

  return (
    <div>
      <button type="button" onClick={onClick} className={cn(className)} aria-busy={state === "building"}>
        {state === "building" ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : state === "ready" ? (
          <Download className="size-4" aria-hidden="true" />
        ) : (
          <FileText className="size-4" aria-hidden="true" />
        )}
        {state === "building"
          ? "Building your playbook"
          : state === "ready"
            ? "Playbook ready: download PDF"
            : label}
      </button>
      {state === "failed" && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          The playbook couldn't be made. Check your connection and try again.
        </p>
      )}
    </div>
  );
}
