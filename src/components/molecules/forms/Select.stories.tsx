import type { Meta, StoryObj } from "@storybook/react";
import type { SelectProp } from "nxs-form";
import Select from "./Select";
import "../../stories/states-matrix.css";

/**
 * Select is a styled wrapper over a native `<select>`.
 *
 * Gotcha: `name` is REQUIRED. It is the id the visible `<Label htmlFor>` binds
 * to AND the aria-label fallback when labels are hidden, so omitting it leaves
 * screen-reader users with an unlabelled control (the historical "Select just
 * renders nothing / an error" symptom traces back to a missing name). Pass
 * `list` as `OptionProps[]` (`{ name, value, label, uid }`); `active` is the
 * currently selected value; `placeholder` is the disabled first row (defaults
 * to "Choose Selection", pass a localized string to avoid hardcoded English).
 */
const meta: Meta<typeof Select> = {
  title: "Molecules/Select",
  component: Select,
  tags: ["autodocs"],
  argTypes: {
    name: { control: "text" },
    label: { control: "text" },
    active: { control: "text" },
    placeholder: { control: "text" },
    className: { control: "text" },
    hideLabels: { control: "boolean" },
    clearSelection: { control: "boolean" },
    isDisabled: { control: "boolean" },
    onChange: { action: "changed" },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 360, padding: "1rem" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Select>;

const currencies = [
  { uid: "usd", name: "usd", value: "usd", label: "US Dollar" },
  { uid: "eur", name: "eur", value: "eur", label: "Euro" },
  { uid: "mxn", name: "mxn", value: "mxn", label: "Mexican Peso" },
];

/** Default: a named select with a placeholder and nothing selected yet. */
export const Default: Story = {
  args: {
    name: "currency",
    label: "Currency",
    list: currencies,
    placeholder: "Choose a currency",
  },
};

/** A value is selected via `active`. */
export const WithSelection: Story = {
  args: {
    name: "currency",
    label: "Currency",
    list: currencies,
    active: "eur",
  },
};

/** `clearSelection` adds a clear (x) button once a value is chosen. */
export const Clearable: Story = {
  args: {
    name: "currency",
    label: "Currency",
    list: currencies,
    active: "usd",
    clearSelection: true,
  },
};

/** Disabled control. */
export const Disabled: Story = {
  args: {
    name: "currency",
    label: "Currency",
    list: currencies,
    active: "usd",
    isDisabled: true,
  },
};

const foods = [
  { uid: "fruit", label: "Fruit", options: [{ uid: "apple", name: "apple", value: "apple", label: "Apple" }] },
  {
    uid: "veg",
    label: "Vegetables",
    options: [
      { uid: "kale", name: "kale", value: "kale", label: "Kale" },
      { uid: "leek", name: "leek", value: "leek", label: "Leek" },
    ],
  },
];

/** `value` selects by option value (2026-11 item 337); `active` is ignored when it is set. */
export const ByValue: Story = {
  args: { name: "currency", label: "Currency", list: currencies, value: "mxn" },
};

/** `groups` renders optgroups after `list`, here selected by value with a localized clear label. */
export const OptionGroups: Story = {
  args: {
    name: "food",
    label: "Food",
    list: [],
    groups: foods,
    value: "leek",
    placeholder: "Pick a food",
    clearSelection: true,
    clearLabel: "Clear the food",
  },
};

/** `labelId` names the control by a label the caller already renders, with no aria-label fallback. */
export const NamedByLabelId: Story = {
  render: (args) => (
    <>
      <p id="story-currency-heading">Payout currency</p>
      <Select {...args} name="payout-currency" list={currencies} labelId="story-currency-heading" value="" placeholder="Choose a currency" />
    </>
  ),
};

// ── The Filled look in every state and theme (2026-12 item 458) ──
// "Nobody replacing" is the chosen option on purpose: its descenders (y, p, g) are exactly what the
// old 8px block padding clipped at 36px, so a clipped tail is visible here at a glance.
const replacements = [
  { uid: "nobody", name: "nobody", value: "nobody", label: "Nobody replacing" },
  { uid: "agency", name: "agency", value: "agency", label: "Agency temp, until Friday" },
];

const FILLED_STATES: [string, Partial<SelectProp>][] = [
  ["resting", { value: "" }],
  ["chosen", { value: "nobody" }],
  ["disabled", { value: "nobody", isDisabled: true }],
  ["invalid", { value: "", error: "Choose who covers this shift" }],
];

// Arcane is layered on dark, so its block carries both classes, as the platform shell does.
const FILLED_THEMES: [string, string, string][] = [
  ["light", "Light", ""],
  ["dark", "Dark", "sb-matrix-dark dark-mode"],
  ["arcane", "Arcane", "sb-matrix-dark dark-mode arcane-mode"],
];

/**
 * The Filled select, the element default, in every state and all three themes on one screen.
 * What to look for: one chevron and no OS arrow; "Nobody replacing" with whole descenders; the 2px
 * bottom edge visible on the surface in every theme; disabled text muted; the invalid edge in the
 * danger text color, not a faint one. Tab onto a control to see the focus ring and the bottom edge
 * turn the ring color.
 */
export const FilledStates: Story = {
  render: () => (
    <div className="sb-matrix">
      {FILLED_THEMES.map(([theme, title, themeClass]) => (
        <section className={themeClass ? `sb-matrix ${themeClass}` : "sb-matrix"} key={theme}>
          <h2 className="sb-matrix-title">{title}</h2>
          {FILLED_STATES.map(([state, over]) => (
            <div className="sb-matrix-cell" key={`${theme}-${state}`}>
              <span className="sb-matrix-heading">{state}</span>
              <Select
                name={`replacement-${theme}-${state}`}
                label="Who covers the shift"
                list={replacements}
                placeholder="Choose a replacement"
                {...over}
              />
            </div>
          ))}
        </section>
      ))}
    </div>
  ),
};

// ── The Compact pill (2026-12 item 458 Phase 2) ──
const statuses = [
  { uid: "open", name: "open", value: "open", label: "Open" },
  { uid: "done", name: "done", value: "done", label: "Done" },
];
const owners = [
  { uid: "anyone", name: "anyone", value: "anyone", label: "Anyone" },
  { uid: "me", name: "me", value: "me", label: "Assigned to me" },
];
const sorts = [
  { uid: "newest", name: "newest", value: "newest", label: "Newest first" },
  { uid: "oldest", name: "oldest", value: "oldest", label: "Oldest first" },
];

const TOOLBAR_PILLS: [string, string, typeof statuses, string][] = [
  ["status", "Status", statuses, "open"],
  ["owner", "Owner", owners, "anyone"],
  ["sort", "Sort", sorts, "newest"],
];

/**
 * The Compact pill: round, transparent, a 1px edge on every side, sized to its text. A caller opts
 * in with `variant="pill"` (or `nxs-select-pill` on a bare select's wrapper), here a toolbar of
 * three filters and a labelled form field, whose label stays above the pill.
 *
 * The automatic switch: at a viewport 770px or narrower, or on a coarse pointer (a phone, a tablet
 * or a touchscreen laptop), every select is the pill at 44px, the Filled ones included, with no prop.
 * Narrow the canvas or turn on touch emulation to see the Filled story above turn into this one.
 * On a fine pointer above 770px the opted in pill is 32px.
 */
export const Pill: Story = {
  render: () => (
    <div className="sb-matrix">
      {FILLED_THEMES.map(([theme, title, themeClass]) => (
        <section className={themeClass ? `sb-matrix ${themeClass}` : "sb-matrix"} key={theme}>
          <h2 className="sb-matrix-title">{title}</h2>
          <div className="sb-toolbar">
            {TOOLBAR_PILLS.map(([name, label, options, value]) => (
              <Select key={name} name={`${name}-${theme}`} label={label} hideLabels list={options} value={value} variant="pill" />
            ))}
          </div>
          <Select
            name={`replacement-pill-${theme}`}
            label="Who covers the shift"
            list={replacements}
            value="nobody"
            placeholder="Choose a replacement"
            variant="pill"
          />
        </section>
      ))}
    </div>
  ),
};
