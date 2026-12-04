import { initLabels } from "@nxs-utils/form/labels";
import type { LabelProps } from "nxs-form";
import { useFieldDomId } from "@nxs-utils/hooks/useFieldDomId";

// The English word, used where a consumer passes none of its own (FormFieldWords.required).
const REQUIRED_LABEL = "required";

const Label: React.FC<LabelProps> = (props) => {
  const { label, error, className, name, message, isRequired, requiredLabel = REQUIRED_LABEL } = props;
  const domId = useFieldDomId(name);
  const labelCap = label
    ? label.charAt(0).toUpperCase() + label.slice(1)
    : initLabels.label && initLabels.label.charAt(0).toUpperCase() + initLabels.label.slice(1);

  return (
    // The id exists only on a required label so an optional field keeps its markup byte for byte;
    // it is what UploadFile's choose button points aria-labelledby at (2026-11 item 326).
    <label htmlFor={domId} className={className} id={isRequired && domId ? `${domId}-label` : undefined}>
      <span className="label-name">{labelCap}</span>
      {isRequired && (
        // The asterisk is for sighted readers only; a screen reader hears the word instead, because
        // "star" tells it nothing. The word stays even where the control also sets aria-required:
        // the date trigger and DataList are buttons, where aria-required is not allowed, so this
        // word is the only cue that reaches them. A doubled "required" on a native input is
        // redundant, not wrong (owner AFK decision on 2026-11 item 326).
        <>
          <span className="label-required" aria-hidden="true">
            *
          </span>
          <span className="sr-only"> {requiredLabel}</span>
        </>
      )}{" "}
      {error && (
        // role="alert" + the predictable `${domId}-error` id let the matching input wire
        // aria-describedby/aria-invalid so screen readers announce the validation error.
        <span className="required" id={domId ? `${domId}-error` : undefined} role="alert">
          {error}
        </span>
      )}
      {message && <span className="success">{message}</span>}
    </label>
  );
};
export default Label;
