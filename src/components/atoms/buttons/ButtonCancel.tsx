import { Icon } from "@nxs-atoms";
import CancelDialog from "@nxs-organism/card/CancelDialog";
import type { ButtonProps } from "nxs-button";
import { useEffect, useState } from "react";
import { devWarn } from "@nxs-utils/app/devWarn";
import Button from "./Button";
import { buildNxsButtonClass } from "../../../@types/Variant";

// Cancel is the neutral way out, so it renders the secondary nxs-btn (2026-11 item 337). The legacy
// btn-main and btn-cancel classes stay beside it because the client still styles them; they go with
// 2026-11 item 339.
const CANCEL_CLASS = "btn-main btn-cancel";
const cancelClass = (className?: string) =>
  buildNxsButtonClass({ variant: "secondary", className: className ? `${CANCEL_CLASS} ${className}` : CANCEL_CLASS });

const ButtonCancel: React.FC<ButtonProps> = (props) => {
  const { onClick, label, className, confirmSubmit, onSubmit, toggleLabel, hideIcon } = props;
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (confirmSubmit && show) setShow(true);
  }, [confirmSubmit, show]);

  if (show) {
    // Both handlers degrade instead of throwing: a throw from a click handler escapes React as an
    // uncaught error that names nothing, and Form and FormField already log and degrade instead.
    const handleConfirm = () => {
      if (!onClick) {
        devWarn(
          "ButtonCancel",
          'toggled "Do not show again" with no onClick, so nothing ran. With confirmSubmit set, the toggle in the dialog calls onClick.'
        );
        return;
      }
      onClick();
    };
    const handleSubmit = () => {
      setShow(false);
      if (!onSubmit) {
        devWarn(
          "ButtonCancel",
          "confirmed its dialog with no onSubmit, so the dialog closed and nothing ran. With confirmSubmit set, the confirm button calls onSubmit."
        );
        return;
      }
      onSubmit();
    };
    return (
      <CancelDialog
        label={label}
        toggleShow={confirmSubmit}
        toggleLabel={toggleLabel || "Do not show again"}
        onDialogClose={() => setShow(false)}
        onClick={handleConfirm}
        onConfirmClick={handleSubmit}
      />
    );
  }
  if (confirmSubmit) {
    return (
      <Button
        className={cancelClass(className)}
        onClick={() => setShow(true)}
      >
        {!hideIcon && <Icon icon="cancel" />}
        {label || "Cancel"}
      </Button>
    );
  }
  return (
    <Button
      className={cancelClass(className)}
      onClick={() => onClick && onClick()}
    >
      {!hideIcon && <Icon icon="cancel" />}
      {label || "Cancel"}
    </Button>
  );
};
export default ButtonCancel;
