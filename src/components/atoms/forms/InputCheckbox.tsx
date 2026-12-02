import type { InputCheckBoxProps } from "nxs-form";
import { getLinks } from "@nxs-utils/app/getLinks";
import { Hyperlink } from "@nxs-atoms";
import { uniqueId } from "@nxs-utils/data/uniqueId";
import { useFieldDomId } from "@nxs-utils/hooks/useFieldDomId";
import Label from "./Label";

// The English word, used where a consumer passes none of its own (FormFieldWords.required).
const REQUIRED_LABEL = "required";

const InputCheckbox = (props: InputCheckBoxProps) => {
  const { value, onChange, name, className, hideLabel, label, error, formMessage, isDisabled, populateLink } = props;
  const { isRequired, requiredLabel = REQUIRED_LABEL } = props;
  const domId = useFieldDomId(name);

  return (
    // field-shell so a checkbox stacks and spaces like every other field. It keeps rendering its
    // own error node rather than deferring to a FieldShell wrapper, because its label sits BESIDE
    // the control instead of above it, and because it is exported for standalone use where no
    // shell exists. One node, one `${domId}-error` id, no duplicate for aria to be ambiguous about.
    <div className="field-shell">
      <div className="input-checkbox ">
        <input
          className={className}
          name={name}
          type="checkbox"
          disabled={isDisabled}
          checked={value}
          onChange={onChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${domId}-error` : undefined}
          aria-required={isRequired || undefined}
          // give lavels a reason to be there give inputs id
          id={domId}
        />
        {!hideLabel &&
          label &&
          (populateLink ? (
            <label htmlFor={domId}>
              {getLinks(populateLink, label).map((link) => (
                <Hyperlink data={link.data} isLink={link.isLink} link={link.link} key={uniqueId()} />
              ))}
              {/* The same marker Label draws, repeated here because this branch draws its own label
                  of links (the agreement checkbox) and Label cannot hold them. */}
              {isRequired && (
                <>
                  <span className="label-required" aria-hidden="true">
                    *
                  </span>
                  <span className="sr-only"> {requiredLabel}</span>
                </>
              )}
            </label>
          ) : (
            // error is rendered once above (with the describedby id); not repeated on the Label.
            <Label name={name} label={label} message={formMessage} isRequired={isRequired} requiredLabel={requiredLabel} />
          ))}
      </div>
      {/* After the control, matching every other field. role="alert" announces it, and the id is
          what the checkbox's aria-describedby points at. */}
      {error && (
        <span className="required field-error" id={`${domId}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
};
export default InputCheckbox;
