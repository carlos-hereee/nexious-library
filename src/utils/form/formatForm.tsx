import type { FieldValueProps, AddEntryValueProps, FormInitialValue } from "nxs-form";
import type { KeyStringProp, ObjectToArray } from "custom-props";
import { uniqueId } from "../data/uniqueId";
import { initLabels } from "./labels";
import { initPlaceholders } from "./placeholders";

export const formatInitialFormValues: ObjectToArray<FormInitialValue> = (obj) => {
  if (!obj) return [];
  if (typeof obj === "object") return Object.keys(obj).map((key) => ({ [key]: obj[key] }));
  return [];
};
/**
 * A field wearing the consumer's current label and placeholder for its name. Seeding and every render
 * go through it, because a field's own copy is written once, on mount, while a consumer that switches
 * language passes new copy to a form already open (2026-12 item 84). A name the copy leaves out keeps
 * what the field has. It returns a new field and never touches the value or the fieldId, so nothing a
 * person typed and no validation error, which is keyed by fieldId, can be lost to a relabel.
 */
export const withCurrentCopy = (
  field: FieldValueProps,
  copy: { labels?: KeyStringProp; placeholders?: KeyStringProp }
): FieldValueProps => ({
  ...field,
  label: copy.labels?.[field.name] || field.label,
  placeholder: copy.placeholders?.[field.name] || field.placeholder,
});

export const formatFieldEntry = (props: AddEntryValueProps): FieldValueProps[] => {
  const { formatValues, labels, types, placeholders, fieldHeading, addEntry, sharedKey, group } = props;
  return formatValues.map((current) => {
    // value name
    const name = Object.keys(current)[0];
    // unit data
    const data: FieldValueProps = {
      name,
      group,
      fieldHeading,
      value: current[name],
      label: initLabels[name] || "No label added",
      type: "text",
      placeholder: initPlaceholders[name],
      fieldId: uniqueId(),
      sharedKey,
    };
    if (addEntry) {
      data.groupName = addEntry.groupName;
      data.fieldHeading = addEntry.fieldHeading;
      data.canMultiply = addEntry.canMultiply || false;
      data.canRemove = true;
      data.onMultiply = {
        additionLabel: addEntry.additionLabel,
        name: addEntry.groupName,
        removalLabel: addEntry.removalLabel,
      };
    }
    // if null or undefined use appropriate values
    if (types && types[name] === "checkbox") data.value = data.value || false;
    if (types && types[name]) data.type = types[name];
    // The consumer's labels and placeholders win over the library's own defaults set above.
    return withCurrentCopy(data, { labels, placeholders });
  });
};
