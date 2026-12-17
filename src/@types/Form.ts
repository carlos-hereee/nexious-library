/* eslint-disable @typescript-eslint/no-explicit-any */
import type { KeyboardEvent } from "react";
import type { MenuItemProp } from "nxs-navigation";
import type { KeyStringProp, OnchangeProps } from "custom-props";

export interface AddFieldEntry {
  entry: FieldValueProps;
  oldValues: FieldValueProps[];
  name: string;
  groupName: string;
}
export interface ValidateInverseCheckbox {
  oldValues: FieldValueProps[];
  current: FieldValueProps;
  inverseCheckbox: (targets: string[], inverseValue: boolean, oldValues: FieldValueProps[]) => FieldValueProps[];
}
export type FormInitialValue = File | Blob | string | number | boolean;
export type FormValueProps = { [key: string]: FormInitialValue };
export type InitialExtraValue = {
  [key: string]: FormInitialValue;
  sharedKey: string;
};
export type OptionDataProps = {
  data: OptionProps;
  isDisabled?: boolean;
  hideOption?: boolean;
};
export type OptionProps = {
  name: string;
  value: string;
  label: string;
  icon?: string;
  thumbnail?: string;
  uid?: string;
  listItemId?: string;
};
export type FieldDateWeekProps = {
  name: string;
  onChange: (e: string) => void;
  value: string;
  placeholder: string;
  hideLabels?: boolean;
  isDisabled?: boolean;
  label?: string;
  error?: string;
  formMessage?: string;
};
export type FieldDateTimeProps = {
  name: string;
  onChange?: (e: string) => void;
  value: string;
  placeholder?: string;
  hideLabels?: boolean;
  isDisabled?: boolean;
  label?: string;
  error?: string;
  formMessage?: string;
};
// The date trigger plus its calendar popover. Label, message and the error node are the shell's
// job now, so they are not on this type; only what the control itself needs is.
export type FieldDateProps = {
  name: string;
  value: string;
  onChange?: (e: string) => void;
  placeholder?: string;
  isDisabled?: boolean;
  error?: string;
  // Opt back in to the old behavior where merely rendering the field emitted today's date.
  // OFF by default: with it on, an optional date field can never be left blank.
  defaultToToday?: boolean;
};
// One time control (native <input type="time">). `list` renders a <datalist> of suggestions on
// that same input, so a constrained slot set stays ONE control rather than becoming two.
export type FieldTimeProps = {
  name: string;
  value: string;
  onChange?: (e: string) => void;
  isDisabled?: boolean;
  error?: string;
  list?: OptionProps[];
  // Sets aria-required on the time input. Form sets it from schema.required (2026-11 item 326).
  isRequired?: boolean;
};
// Serves both "date-day" and "date-week". `dayLabels` localizes the seven visible labels; the
// stored VALUE stays the English day name, because that is what consumers already have saved.
export type FieldDayProps = {
  name: string;
  value: string;
  onChange?: (e: string) => void;
  placeholder?: string;
  isDisabled?: boolean;
  error?: string;
  dayLabels?: string[];
  // Sets aria-required on the select. Form sets it from schema.required (2026-11 item 326).
  isRequired?: boolean;
};
export type AuthFieldProp = {
  name: string;
  onChange: (value: string) => void;
  value: string;
  placeholder: string;
  hideLabels?: boolean;
  isDisabled?: boolean;
  labels?: string;
  error?: string;
  formMessage?: string;
  // Names the eye button while the password is hidden. Default "Show password".
  showPasswordLabel?: string;
  // Names the eye button while the password is shown. Default "Hide password".
  hidePasswordLabel?: string;
  // Sets aria-required on the password input. Form sets it from schema.required (2026-11 item 326).
  isRequired?: boolean;
};
export type SelectFileProp = {
  name: string;
  filename: string;
  file: File;
};
export interface FormSchemaProps {
  required?: string[];
  unique?: { name: string; list: string[] }[];
  match?: { name: string; value: string }[];
  count?: { [key: string]: { min: number; max: number } };
}
export interface FieldCountSchemaProps {
  name: string;
  max?: number;
  min?: number;
}
// Type declarations go here
export type FormProps = {
  // required props
  initialValues: { [key: string]: FormInitialValue };
  // See HeroProps.isDev, overrides dev-panel visibility for this component.
  isDev?: boolean;
  // optional
  // Applied to the <form> element's id when provided (handy for testing/aria).
  // Optional because Form works without it; was previously required but unused.
  formId?: string;
  heading?: string;
  previewLabel?: string;
  responseError?: string;
  submitLabel?: string;
  className?: string;
  submitIcon?: string;
  cancelLabel?: string;
  hideLabels?: boolean;
  hideSubmit?: boolean;
  confirmRemovals?: boolean;
  withFileUpload?: boolean;
  disableForm?: boolean;
  formScroll?: boolean;
  // showAuthTips?: boolean;
  dataList?: { [key: string]: MenuItemProp[] };
  clearSelection?: { [key: string]: boolean };
  schema?: FormSchemaProps;
  fieldHeading?: KeyStringProp;
  // A node rendered beside a TOP LEVEL field's label, keyed by field NAME (the key in
  // initialValues, which is what a consumer's form config already speaks), never by the generated
  // fieldId. Entry and multiply group fields ignore it on purpose: a group repeats the same field
  // names once per slot, so one node per name could only be duplicated into every slot or land on
  // an arbitrary one. The library attaches no meaning to the node. A consumer that leaves this off
  // gets the DOM it gets today, byte for byte.
  fieldAddons?: Record<string, React.ReactNode>;
  // A handle to the cards of every repeating group, for a consumer that must read or fill cards
  // the DOM cannot reach: Form renders only the ACTIVE card of a group, and a card's fields reuse
  // names (title, body) that top level fields also use, so cards are addressed by group name and
  // card key only. The handle is set while Form is mounted and nulled on unmount. A consumer that
  // leaves this off gets the DOM and the submit payload it gets today, byte for byte.
  entriesRef?: React.MutableRefObject<FormEntriesHandle | null>;
  // Cards per group name, a group that is off counting 0. Called once after Form seeds its
  // entries, then whenever a group is turned on or off or a card is added or removed (appends
  // through entriesRef included). Never called for a text edit, and calling it never re-renders
  // Form.
  onEntriesChange?: (summary: Record<string, number>) => void;
  populateLink?: { [key: string]: { word: string; link: string }[] };
  // The words Form's own controls draw that no field label covers (the file picker, the entry
  // switcher and the entry buttons). Each one left off keeps its English default, so a consumer
  // passing nothing renders exactly what it rendered before.
  fieldWords?: FormFieldWords;
  labels?: KeyStringProp;
  placeholders?: KeyStringProp;
  entries?: { [key: string]: KeyStringProp[] };
  types?: KeyStringProp;
  addEntry?: { [key: string]: AddEntryProps };
  onSubmit?: (e: any) => void;
  onChange?: (e: FormInitialValue) => void;
  onCancel?: () => void;
  onViewPreview?: (e: any) => void;
};
/**
 * The words Form's own controls draw, for a consumer that renders in a language other than English.
 * A word that carries numbers is a function, because where the numbers stand differs by language.
 */
export interface FormFieldWords {
  /** The file picker's button. Default "Choose a file". */
  selectFile?: string;
  /** The file picker's remove button. Default "Remove File". */
  removeFile?: string;
  /** Over the file picker's preview. Default "Image Preview". */
  imagePreview?: string;
  /** Under the entry switcher. Default "2 of 20". */
  entryCount?: (count: number, max: number) => string;
  /** Names one entry for a screen reader. Default "Entry 2 of 3", "Image 2 of 3" in a gallery group. */
  entryPosition?: (position: number, count: number) => string;
  /** Said after the position of an entry nothing identifies yet. Default "empty". */
  entryEmpty?: string;
  /** The add button's hint. Default "Add another". */
  addEntry?: string;
  /** The add button's hint once the group is full. Default "No more allowed". */
  entriesFull?: string;
  /** The remove question's opt out. Default "Don't show again". */
  skipRemovalQuestion?: string;
  /**
   * Read by a screen reader after the label of a field named in `schema.required`, where sighted
   * readers see the asterisk. Default "required".
   */
  required?: string;
  /** Beside the file picker on a device with a mouse, saying an image can be dropped there. Default "or drop an image here". */
  dropHint?: string;
  /** Names a password field's eye button while the password is hidden. Default "Show password". */
  showPassword?: string;
  /** Names a password field's eye button while the password is shown. Default "Hide password". */
  hidePassword?: string;
}
// What FormProps.entriesRef points at. Groups are named by their `groupName` (sections), never by
// the toggle field that opens them (hasSections). A card's position is its place in the group's
// insertion order, the same order the submit payload and the entry strip use. Only the cards of a
// group that is ON count: a group turned off reads as no cards, takes no writes and takes no
// appends, exactly as the submit leaves it out.
export interface FormEntriesHandle {
  // Every declared group, every card in order, each card's values keyed by field name, read from
  // Form's state as it is now (not as it was at mount).
  readEntries: () => Record<string, Array<{ key: string; values: Record<string, FormInitialValue> }>>;
  // Sets the named fields of the keyed cards in one state update, repainting the active card's
  // inputs. Unknown keys and field names are skipped. Returns the keys written.
  writeEntries: (
    groupName: string,
    updates: Array<{ key: string; values: Record<string, FormInitialValue> }>
  ) => string[];
  // Adds one card per item, its named fields filled, through the same path as the group's own add
  // button, stopping at the group's `max`. The active card does not change. Returns the new keys.
  appendEntries: (groupName: string, items: Array<Record<string, FormInitialValue>>) => string[];
}
export type InputCheckBoxProps = {
  name: string;
  value: boolean;
  label?: string;
  className?: string;
  error?: string;
  type?: string;
  placeholder?: string;
  populateLink?: { word: string; link: string }[];
  min?: number;
  max?: number;
  hideLabel?: boolean;
  checked?: boolean;
  isDisabled?: boolean;
  onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  onBlur?: () => void;
  formMessage?: string;
  // Draws the required marker in either label branch and sets aria-required on the checkbox.
  isRequired?: boolean;
  // The word a screen reader hears for the marker. Defaults to "required".
  requiredLabel?: string;
};
export interface NumberInputProps {
  name: string;
  value: number;
  label?: string;
  className?: string;
  error?: string;
  type?: string;
  placeholder?: string;
  schema?: { max?: number; min?: number };
  min?: number;
  max?: number;
  hideLabel?: boolean;
  checked?: boolean;
  isDisabled?: boolean;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  formMessage?: string;
  // Sets aria-required on every input the control renders (2026-11 item 326).
  isRequired?: boolean;
}
export type InputProps = {
  name: string;
  value?: string;
  label?: string;
  className?: string;
  error?: string;
  type?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  hideLabel?: boolean;
  checked?: boolean;
  isDisabled?: boolean;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  autoComplete?: string;
  formMessage?: string;
  // Sets aria-required on the control. The visible marker is the label's job, never the input's.
  isRequired?: boolean;
};
// `value` is the COMMITTED search, not what is being typed: SearchBar holds the typed text itself and
// calls `onChange` after the pause. `name` is the input id, so it must be unique per mount. `label` is
// required because a placeholder disappears the moment someone types; `labelClassName` defaults to
// visually hidden, so pass one to show it.
export interface SearchBarProps {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  debounceMs?: number;
  isDisabled?: boolean;
  // How many results the current search leaves, announced in a polite status region when set.
  resultCount?: number;
  // Turns resultCount into the announced sentence. Defaults to English ("1 result", "4 results");
  // pass a localized formatter.
  formatResultCount?: (count: number) => string;
}
export type FieldInitialValueProps = {
  value: FormInitialValue | { [key: string]: FormInitialValue }[];
  name: string;
  placeholder: string;
  type: string;
  label: string;
  fieldHeading?: KeyStringProp;
  canMultiply?: boolean;
  canRemove?: boolean;
  group?: string;
  sharedKey?: string;
  groupName?: string;
  fieldId?: string;
  onMultiply?: { additionLabel: string; name: string; removalLabel: string };
};
export type FieldValueData = {
  value?: FormInitialValue;
  name?: string;
  group: string;
  sharedKey: string;
  groupName: string;
};
export type FieldEntryProps = { [id: string]: FieldValueProps[] };
export type FieldValueProps = {
  value: FormInitialValue;
  name: string;
  placeholder: string;
  type: string;
  label: string;
  fieldHeading?: KeyStringProp;
  fieldId: string;
  // new entry values
  sharedKey?: string;
  groupName?: string;
  group?: string;
  canMultiply?: boolean;
  canRemove?: boolean;
  onMultiply?: { additionLabel: string; name: string; removalLabel: string };
};
export interface PaginateFormProps {
  // required props
  paginate: FormProps[];
  // See HeroProps.isDev, overrides dev-panel visibility for this component.
  isDev?: boolean;
  page?: number;
  navigationHeading?: string;
  // optional props
  order?: string[]; // defaults set to first form on list
  hideNavigation?: boolean;
  responseError?: string;
  className?: string;
  previewPage?: React.JSX.Element | null;
  onFormSubmit?: (e: unknown) => void;
  onCancel?: () => void;
  onPageClick?: () => void;
  onDialogClose?: () => void;
  setNewPage?: (e: number) => void;
}
export type AddEntryProps = {
  additionLabel: string;
  removalLabel: string;
  groupName: string;
  initialValues: { [key: string]: string };
  types: KeyStringProp;
  fieldHeading: KeyStringProp;
  onMultiply: { additionLabel: string; name: string; removalLabel: string };
  labels: KeyStringProp;
  max?: number;
  placeholders?: KeyStringProp;
  canMultiply?: boolean;
};
export type EntryDataProps = { value: number; fieldHeading?: string; name: string };

export type FormatEntryProps = {
  group: string;
  // oldValues: FieldValueProps[];
  addEntry: AddEntryProps;
};

export type AddEntryValueProps = {
  formatValues: { [key: string]: FormInitialValue }[];
  labels?: KeyStringProp;
  types?: KeyStringProp;
  placeholders?: KeyStringProp;
  addEntry?: AddEntryProps;
  fieldHeading?: KeyStringProp;
  group?: string;
  sharedKey?: string;
  groupName?: string;
};
export interface FormFieldProps {
  name: string;
  value: FormInitialValue;
  placeholder: string;
  label: string;
  type: string;
  fieldId: string;
  className?: string;
  selected?: string;
  hideLabels?: boolean;
  confirmRemoval?: boolean;
  disableForm?: boolean;
  group?: string;
  sharedKey?: string;
  canMultiply?: boolean;
  isEntry?: boolean;
  entry?: AddEntryProps;
  entries?: { [id: string]: FieldValueProps[] };
  activeEntry?: string;
  clearSelection?: { [key: string]: boolean };
  onMultiplyClick?: () => void;
  setActiveEntry?: (n: KeyStringProp) => void;
  formError?: string;
  populateLink?: { word: string; link: string }[];
  formMessage?: string;
  dataList?: { [key: string]: MenuItemProp[] };
  countSchema?: FieldCountSchemaProps[];
  fieldHeading?: { [key: string]: string };
  // Rendered by FieldShell beside this field's label (see FieldShellProps.addon). Form sets it from
  // fieldAddons; FormField's entry branch deliberately does not forward it into a group's slots.
  addon?: React.ReactNode;
  // Form's own control words (FormProps.fieldWords). Unlike addon it reaches a group's slots too.
  fieldWords?: FormFieldWords;
  // True when this TOP LEVEL field's name is in the Form's schema.required. FormField's entry
  // branch clears it for a group's slots, because required validation never reads a card's live
  // value, so a marker there would promise a check that cannot be met (2026-11 item 326).
  isRequired?: boolean;
  handleChange: (value: FormInitialValue, fieldId?: string) => void;
  setConfirmRemovals?: (key: boolean) => void;
  handleCheckbox?: (key: OnchangeProps) => void;
  onRemovalClick?: (groupName: string, idx: number) => void;
}
// The one entry switcher. `entries` is the whole group, not just the active slot, because the
// tile content is derived from each slot's own data (its upload, or its first text value).
export interface EntryNavigatorProps {
  entries: FieldEntryProps;
  activeEntry: string;
  max?: number;
  isDisabled?: boolean;
  railLabel?: string;
  // Names the thing being switched between, for the accessible label ("Image 3 of 7"). Defaults
  // to "Item" because the switcher is no longer image-only; a store-hours group is not images.
  itemNoun?: string;
  // "rail" is the vertical column beside a large hero (the catalog); "strip" is the horizontal
  // row above the fields (everything else).
  orientation?: "rail" | "strip";
  // Consumer override for a tile's text, consulted only when the slot's own data yields nothing.
  getTileLabel?: (key: string, index: number) => string;
  /** The line under the tiles. Defaults to English ("2 of 20"); pass a localized formatter. */
  formatCount?: (count: number, max: number) => string;
  /** Names a tile by position. Defaults to English ("Item 2 of 3"); it replaces itemNoun's sentence. */
  formatPosition?: (position: number, count: number) => string;
  /** Said after the position of a tile nothing identifies. Defaults to "empty". */
  emptyLabel?: string;
  onSelect: (sharedKey: string) => void;
}
/** @deprecated Renamed to EntryNavigatorProps when the numbered and thumbnail switchers merged. */
export type EntryThumbnailRailProps = EntryNavigatorProps;
export interface LabelProps {
  label: string;
  name: string;
  className?: string;
  error?: string;
  message?: string;
  // Draws a red asterisk (hidden from assistive tech) and a visually hidden `requiredLabel` after
  // the label text, and gives the <label> the id `${domId}-label` so a control that is not the
  // label's own target (the file picker's button) can be named by it. Off, the markup is unchanged.
  isRequired?: boolean;
  // The word a screen reader hears for the marker. Defaults to "required".
  requiredLabel?: string;
}
// The one field layout: label, control, optional help, error. `error` is rendered by the shell
// and must NOT also be passed to a Label inside it, or two nodes share the `${name}-error` id
// that every control's aria-describedby points at.
export interface FieldShellProps {
  name: string;
  children: React.ReactNode;
  label?: string;
  hideLabel?: boolean;
  error?: string;
  message?: string;
  help?: string;
  className?: string;
  // An optional node placed beside the label: the shell renders `div.field-label-row` with the
  // label first and the node last inside `span.field-addon`, pushed to the end of the row. It is a
  // SIBLING of the <label>, never a child, so pressing it does not focus the control and the
  // control's accessible name stays the label text. With hideLabel the label is still rendered
  // (sr-only) and still names the control, and the addon still shows. Left off, the shell renders
  // exactly what it rendered before the slot existed, with no row wrapper.
  addon?: React.ReactNode;
  // Passed to the shell's Label (see LabelProps.isRequired and requiredLabel).
  isRequired?: boolean;
  requiredLabel?: string;
}
/**
 * What `UploadFile` hands a custom trigger through `renderTrigger`.
 */
export interface UploadFileTriggerProps {
  /** Opens the native file picker. Does nothing while `input.isDisabled` is set. */
  openPicker: () => void;
  /** Mirrors `input.isDisabled`, so the trigger can draw and announce its own disabled state. */
  isDisabled: boolean;
}
export interface UploadFileProps {
  input: InputProps;
  label: string;
  value: File | string;
  className?: string;
  hideLabels?: boolean;
  selectLabel?: string;
  /** The remove button's words, which also name the small x on the preview. Defaults to "Remove File". */
  removeLabel?: string;
  /** Over the preview. Defaults to "Image Preview". */
  previewLabel?: string;
  /**
   * Beside the choose button, saying an image can be dropped on the field. Hidden on touch screens,
   * where nothing can be dropped. Defaults to "or drop an image here". Not drawn with `renderTrigger`.
   */
  dropHint?: string;
  error?: string;
  onSelect: (e: File | string) => void;
  formMessage?: string;
  /**
   * Marks the field required: the hidden input gets aria-required, and the choose button is named
   * by its own words followed by the field's label, which carries the required word. The label it
   * points at is the shell's when `hideLabels` is set, or UploadFile's own otherwise.
   */
  isRequired?: boolean;
  /** The word a screen reader hears for UploadFile's own required marker. Defaults to "required". */
  requiredLabel?: string;
  /**
   * Replaces the choose button, the remove buttons and the preview with the consumer's own element,
   * so an image can be its own picker (an in place image editor). The function receives
   * `openPicker` and `isDisabled` and returns the trigger; render a real `<button type="button">`
   * that calls `openPicker` on click, which gives it Enter, Space and touch activation, and give it
   * the accessible name ("Change hero image"), because UploadFile draws no label in this mode.
   * The consumer draws its own preview from the File it receives.
   *
   * With a trigger, `onSelect` fires only when a file is picked and always with a `File`: `value`
   * is not echoed back on mount or on change, and the hidden input is cleared after each pick so
   * the same file can be picked again. `label` names the hidden input only; `className`,
   * `hideLabels`, `selectLabel`, `removeLabel`, `previewLabel`, `dropHint`, `error` and `formMessage` are not drawn, and a
   * dropped or pasted file is not taken. Left off, UploadFile
   * renders and behaves exactly as it does without the prop.
   */
  renderTrigger?: (trigger: UploadFileTriggerProps) => React.ReactNode;
}
export interface TextAreaProps {
  input: InputProps;
  className?: string;
  error?: string;
  hideLabels?: boolean;
  formMessage?: string;
}
export interface SelectProp {
  name: string;
  list: OptionProps[];
  active?: string;
  className?: string;
  hideLabels?: boolean;
  label?: string;
  error?: string;
  clearSelection?: boolean;
  isDisabled?: boolean;
  // Set when a FieldShell above this control owns the label and the `${name}-error` node. The
  // control then renders neither, and drops its fallback aria-label so the shell's real (possibly
  // visually hidden) <label htmlFor> is what names it. Two nodes sharing the error id would make
  // aria-describedby ambiguous, and a leftover aria-label would beat the real label and announce
  // the raw field name. Standalone Select leaves this off and keeps owning all three.
  inShell?: boolean;
  formMessage?: string;
  // Placeholder shown as the disabled first option when nothing is selected.
  // Defaults to "Choose Selection"; pass a localized string to avoid hardcoded English.
  placeholder?: string;
  // ── 2026-11 item 337 additions, all optional so every 4.x call keeps its behavior ──
  // Selects by option VALUE. When set, the control is driven by it and `active` is ignored; when
  // absent, `active` works exactly as before (the displayed text in a disabled first option).
  value?: string;
  // Option groups rendered as optgroup after `list`, for a choice that falls into named sets.
  groups?: SelectOptionGroup[];
  // The id of a label the caller already renders. The control is then named by it through
  // aria-labelledby and drops its aria-label fallback.
  labelId?: string;
  // The clear button's accessible name. Defaults to "Clear selection"; pass a localized string.
  clearLabel?: string;
  // The alt text of the selected option's thumbnail. Defaults to "selection thumbnail"; pass a
  // localized string, or "" when the option's own text already says what the picture shows.
  thumbnailAlt?: string;
  // Sets aria-required on the native select (2026-11 item 326).
  isRequired?: boolean;
  /**
   * The look of the control (2026-12 item 458). Defaults to "filled", the field every select draws.
   * "pill" adds `nxs-select-pill` to the wrapper for the round, content sized Compact pill, 32px on
   * a desktop toolbar. On a viewport 770px or narrower, or with a coarse pointer, every select is
   * the 44px pill whatever this says.
   */
  variant?: "filled" | "pill";
  onChange?: (key: string) => void;
}
/** One optgroup of a Select: its visible group label and the options under it. */
export interface SelectOptionGroup {
  label: string;
  options: OptionProps[];
  uid?: string;
}
export type ValidateFormStatus = "error" | "preview" | "validated" | "green" | null;
export type ValidateProps = {
  required?: string[];
  unique?: { name: string; list: string[] }[];
  count?: { [key: string]: { max: number; min: number } };
  match?: { name: string; value: string }[];
  strictCheckbox?: { main: string; inverse: string[] }[];
};
export type DataListProps = {
  list: { [key: string]: string }[];
  formMessage?: string;
  error?: string;
  value: string;
  name: string;
  label?: string;
  hideLabel?: boolean;
  hideList?: boolean;
  isDisabled?: boolean;
  placeholder?: string;
  onChange: (e: string) => void;
};
export type FormatExtraEntryProps = {
  entries: { [key: string]: KeyStringProp[] | KeyStringProp[][] };
  oldValues: FieldValueProps[];
  addEntry: { [key: string]: AddEntryProps };
};
export type FormatEntryProp = {
  value: KeyStringProp;
  addEntry: AddEntryProps;
  group: string;
  targets?: { [x: string]: FieldEntryProps };
  actives?: KeyStringProp;
};

// Public return contract of the useFormValidation hook. Named (not left to inference) so the
// published surface is stable: a refactor that adds/renames/removes a member now fails the
// type-check against this interface instead of silently shifting the type consumers depend on.
export interface UseFormValidationApi {
  validationStatus: ValidateFormStatus;
  formErrors: KeyStringProp;
  formMessage: KeyStringProp;
  setFormErrors: React.Dispatch<React.SetStateAction<KeyStringProp>>;
  setStatus: React.Dispatch<React.SetStateAction<ValidateFormStatus>>;
  validateForm: (values: FieldValueProps[], status?: ValidateFormStatus) => void;
  checkInverseCheckbox: (args: ValidateInverseCheckbox) => FieldValueProps[];
}

// Public return contract of the useValues hook (see UseFormValidationApi for the rationale).
export interface UseValuesApi {
  values: FieldValueProps[];
  entryValues: { [x: string]: FieldEntryProps };
  activeEntry: KeyStringProp;
  setValues: (oldValues: FieldValueProps[]) => void;
  addNewEntry: (args: FormatEntryProps) => FieldValueProps[];
  setActiveEntry: React.Dispatch<React.SetStateAction<KeyStringProp>>;
  setEntries: React.Dispatch<React.SetStateAction<{ [x: string]: FieldEntryProps }>>;
  addExtraEntry: (args: FormatExtraEntryProps) => void;
}

// ── Phase 5 repair ports from the client (2026-11 item 337) ─────────────────────
/** An on and off switch for a setting that takes effect immediately. */
export interface ToggleSwitchProps {
  checked: boolean;
  /** Called on press; the caller flips the value. */
  onChange: () => void;
  /** Names what the switch controls. Required: a switch with no name announces only its state. */
  label: string;
  disabled?: boolean;
  /** The id of an element explaining the state (why it is disabled, a help line). */
  describedBy?: string;
  id?: string;
  /** Appended to the switch's classes. */
  className?: string;
}

/** A settings row: a label and a help line beside a ToggleSwitch the label also names. */
export interface ToggleRowProps {
  checked: boolean;
  /** Called with the next value. */
  onChange: (next: boolean) => void;
  /** The visible label and the switch's name, already translated. */
  label: string;
  /** The help line; it describes the switch. */
  help?: string;
  disabled?: boolean;
  /** The switch's id, for a control elsewhere that moves focus to it. */
  id?: string;
  /** Appended to the row's classes. */
  className?: string;
}

/** One policy link inside the consent sentence. */
export interface LegalConsentLink {
  label: string;
  href: string;
}
/**
 * The agreement checkbox: "prefix, first link, join, second link", with real links, and an error
 * announced when the reader tries to go on without agreeing. Every word arrives translated.
 */
export interface LegalConsentCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** The words before the first link ("I agree to the"). */
  prefix: string;
  /** The first policy link (the terms). */
  terms: LegalConsentLink;
  /** The words between the links ("and the"). */
  join: string;
  /** The second policy link (the privacy policy). */
  privacy: LegalConsentLink;
  /** A router link component; it receives `to`, so reading a policy keeps a half filled form. */
  linkComponent?: React.ElementType;
  /** Rendered under the checkbox, as an alert, when set. */
  error?: string;
  /** The input's id; a generated id when absent. */
  inputId?: string;
  /** The error's id; a generated id when absent. */
  errorId?: string;
  /** Appended to the root's classes. */
  className?: string;
}
