import { IconButton } from "@nxs-molecules/index";
import type { CopyToClipboardProps } from "nxs-button";
import { useEffect, useState } from "react";
import { devWarn } from "@nxs-utils/app/devWarn";
import { buildNxsButtonClass } from "../../../@types/Variant";

// IconButton takes its look as a class string, so the secondary nxs-btn (2026-11 item 337) is
// composed here with the legacy btn-main kept beside it until 2026-11 item 339.
const COPY_BUTTON_CLASS = buildNxsButtonClass({ variant: "secondary", className: "btn-main" });

const CopyButton = ({ data, label }: CopyToClipboardProps) => {
  const [isCopy, setCopy] = useState(false);

  useEffect(() => {
    if (!isCopy) return undefined;
    // Clear the timer on unmount so the component never calls setCopy on an unmounted node.
    const id = setTimeout(() => setCopy(false), 2300);
    return () => clearTimeout(id);
  }, [isCopy]);

  const copyData = async () => {
    // navigator.clipboard is undefined on insecure (non-HTTPS) origins and the write can
    // reject when blocked. Only flip to the success state (which drives the aria-live
    // "Copied to clipboard" announcement) when the write actually resolves, so screen
    // readers are never told a copy succeeded that did not.
    // Both failures are dev warnings only: a production console line helps no one, and the user
    // facing feedback for a failed copy is a separate gap (logged in TECH_DEBT).
    if (!navigator.clipboard) {
      devWarn(
        "CopyButton",
        "could not copy: navigator.clipboard is undefined on this page. The Clipboard API needs a secure context (HTTPS or localhost)."
      );
      return;
    }
    try {
      await navigator.clipboard.writeText(data);
      setCopy(true);
    } catch (error) {
      const reason = error instanceof Error ? error.name : "unknown error";
      devWarn("CopyButton", `could not copy: the browser refused the clipboard write (${reason}).`);
    }
  };
  return (
    <>
      <IconButton
        icon={{ icon: isCopy ? "check" : "copy", label: label || "Copy link" }}
        onClick={copyData}
        className={COPY_BUTTON_CLASS}
        aria-label={label || "Copy link"}
      />
      {/* The icon swap (copy → check) is silent to screen readers; this polite live region
          announces the success so non-sighted users know the copy happened. */}
      <span aria-live="polite" className="sr-only">
        {isCopy ? "Copied to clipboard" : ""}
      </span>
    </>
  );
};
export default CopyButton;
