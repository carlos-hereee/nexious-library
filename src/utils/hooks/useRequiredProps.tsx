import { useMemo } from "react";
import type { RequiredTypesProps, ErrorMessageProp, LightSystem } from "nxs-errors";

// Which required props a component is missing, ready for <ErrorMessages>. Header and PaginateForm
// call it; it is internal and not exported from the package.
//
// WHY IT DERIVES DURING RENDER: it used to fill state from an effect, so the FIRST render was
// always "green". A component that reads a required prop on that first render (PaginateForm
// indexes `paginate[page]`) crashed with a bare TypeError before its panel could ever show.
// Computing the list in render means the guard sees the truth on the first pass.

// A required prop counts as "missing" when it is undefined, null, or empty
// (empty string, empty array, empty object). Booleans and the number 0 are
// intentionally valid values, never missing, flagging them would wrongly
// reject legitimate `false`/`0` props.
const isMissingValue = (value: unknown): boolean => {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") return Object.keys(value).length === 0;
  return false;
};

export const useRequiredProps = (props: RequiredTypesProps): { lightColor: LightSystem; errors: ErrorMessageProp[] } => {
  // Cheap enough to run every render. `props` is a fresh object literal each time, so it cannot
  // be a memo dependency; the joined name list is the stable identity of "what is missing".
  const missingProps = Object.keys(props).filter((key) => isMissingValue(props[key]));
  const signature = missingProps.join("|");

  const errors = useMemo(
    () =>
      missingProps.map((name) => ({
        prop: name,
        code: "missingProps",
        value: props[name],
        name,
      })),
    // `props` and `missingProps` are rebuilt every render; `signature` is their meaningful
    // projection, so the array (and the panels keyed on it) stays stable while nothing changes.
    [signature]
  );

  return { lightColor: errors.length ? "red" : "green", errors };
};
