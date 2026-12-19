# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Footer socials need a link (2026-12 item 195)

#### Fixed

- **Footer no longer draws its socials block, or the heading above it, when it has no links.**
  Any truthy `media` drew the block, so an app with zero social links printed its socials heading
  over nothing. The block now renders only when `media.medias` holds at least one entry. No prop
  changed; the hours, links, credit and copyright rows are untouched.

## [5.5.0-next.4] - 2026-12-18

### Dark focus ring (2026-12 item 488)

#### Fixed

- **Focus rings in dark and Arcane scopes below the root took the light indigo.** `--focus-ring` is
  declared on `:root` from `--focus-ring-color`, and a custom property resolves its `var()` where
  it is declared, so a `.dark-mode` or `.arcane-mode` subtree kept the light ring. Both blocks in
  `_control.scss` now declare `--focus-ring` again, and the dark block of `_tokens.scss` declares
  `--text-success-color` again for the same reason. A token parity test now fails on any alias a
  theme block leaves at its light value.

### Table corners (2026-12 item 490)

#### Changed

- **`.nxs-table-scroll` clips to `--radius-medium`** (0.5rem). The scroll region's existing
  `overflow: auto` clips the header fill and the last row to the curve, with no outer frame. On a
  table with a visible caption the top corners fall beside the caption, so the header band stays
  square there; a table that hides its caption (`isCaptionVisible={false}`) rounds its header band.
  No prop, markup or copy change.

### The footer's opening hours render through Table (2026-12 item 487)

A visual change to the Footer's hours block and one new optional `Table` prop.

#### Added

- **`Table.hasHeaderRow`** (default `true`, so every existing table is unchanged). Pass `false`
  for a label and value table whose first column is a row header that labels each row; the table
  then draws no column header row. Not for a sortable (`onSort`) or stacked (`isStackedOnMobile`)
  table, which read the header row.
- **`nxs-table-caption-subtitle`**, a second caption line under a `Table` title, smaller and in
  the secondary text color.

#### Changed

- **The Footer's hours are a dense `nxs-table`, one row per day.** The day is the row header that
  labels its hours, there is no column header row, the optional subtitle sits under the title, and
  a footer note spans both columns. Days were columns before, so seven of them no longer need a
  sideways scroll on a phone.
- **No hours table renders without `hoursOfOperation.header.title`.** The caption names the
  table's scroll region and the library holds no words of its own to put there.

#### Removed

- **The 4.x hours markup and its classes:** `table hours-of-operation`,
  `hours-of-operation-wrapper`, `table-footer-caption` and `table-caption-stack`. A consumer that
  styled them styles `nxs-table` instead. `TableHeader`'s 4.x `data` API stays exported.

### A password field's eye button takes the consumer's words (2026-12 item 84)

#### Added

- **`FormFieldWords.showPassword` and `.hidePassword`** (default "Show password" and "Hide password"),
  and **`AuthFieldProp.showPasswordLabel` and `.hidePasswordLabel`** for a field used on its own. The
  button draws only an eye, so this is the name a screen reader reads, and it was English in every
  language. A consumer that passes neither renders what it rendered before.

### Form follows a language switch (2026-12 item 84)

#### Fixed

- **An open `Form` draws new `labels` and `placeholders` in place.** It used to copy both into its
  own state on mount and ignore them after, so a page that switched language kept its first
  language's field names. They are now read on every render, for top level fields, for the cards of
  a repeating group and for that group's add and remove buttons. Typed values, validation errors and
  focus stay put, and a name the new copy leaves out keeps the text it had. No prop changed.

### Charcoal dark theme with one violet accent (2026-12 item 469, Phase 1)

A visual change to every dark surface and a breaking change for `nexious-library/tokens`.

#### Changed

- **Dark is a neutral charcoal ladder.** Page `#121214`, card `#1a1a1d`, nested surface `#232327`,
  warm gray text (`#ececea`, `#b4b3b0`, `#92918e`), charcoal borders, and retuned status sets, with
  no navy and no pure black or white left in the dark tokens.
- **The brand flips to Dero violet on dark.** `--main-brand-color` is `#a78bfa` with dark ink
  labels (`--on-brand-color` `#121214`), the hover and accent shades are `#c4b5fd`, and the focus
  halo is violet.
- **The teal accent is retired in light and dark.** `--accent`, `--accent-hover`, `--accent-strong`
  and `--accent-wash` now alias the brand set, so anything that drew teal draws the brand.
- **`--color-primary` and `--color-on-primary` follow the dark brand** instead of keeping indigo
  and white.

#### Removed

- **`accentWash` leaves the `nexious-library/tokens` color maps.** `--accent-wash` is now a
  `color-mix()` wash, which React Native cannot express.

### Labels on the violet fill (2026-12 item 469, Phase 2)

#### Fixed

- **Every label on a brand fill reads `--on-brand-color`.** The primary button, the selected and
  active buttons, the calendar view switcher's pressed option, today's date disc and the now line
  label, the `.active` state, the selected search dropdown row and the current form step number drew
  a fixed light label that measured about 2.3:1 on the dark violet fill. They now take dark ink on
  dark and Arcane and stay white on indigo in light.

### Four type sizes, 1.5 and 1.2 line heights (2026-12 item 465, Phase 1)

A breaking change for `nexious-library/tokens` and a visual change to every surface: text now
renders in four sizes, 14, 16, 20 and 32px, with a 1.5 line height for reading roles and 1.2 for
every heading role. The owner picks the version level at publish.

#### Added

- **Four scale tokens:** `--type-scale-small` (0.875rem), `--type-scale-body` (1rem),
  `--type-scale-title` (1.25rem) and `--type-scale-display` (2rem), mirrored in
  `nexious-library/tokens` as the new `typeScale` group.

#### Changed

- **The type roles read the four sizes.** Caption and body small take the small size, body and
  card title the body size (a card title stands apart by its semibold weight), section title the
  title size, and page title, title large, display and hero the display size. The hero is fixed at
  32px; its `clamp()` is gone. Weights are unchanged.
- **Role line heights are two tokens.** Body, body small and caption read `--line-height-base`
  (1.5); display, hero, title large, page title, section title and card title read
  `--line-height-tight` (1.2).
- **The nine `--text-*` steps are aliases** of the nearest scale size: extra small and small to
  small, base and large to body, extra large and 2x large to title, 3x, 4x and 5x large to display.
  Phase 4 below removes them.
- **Breaking, `nexious-library/tokens`:** every `type` role takes the sizes and line heights above
  (hero 36 to 32, display 48 to 32, title large 36 to 32, page title 30 to 32, card title 18 to 16,
  caption 12 to 14), and every `fontSize` step takes its alias value.

### The nine size steps are removed (2026-12 item 465, Phase 4)

A breaking change for any consumer that reads a size step or `fontSize`; the owner picks the
version level at publish.

#### Removed

- **Breaking: the nine `--text-*` size steps** (`--text-extra-small`, `--text-small`,
  `--text-base`, `--text-large`, `--text-extra-large`, `--text-2x-large`, `--text-3x-large`,
  `--text-4x-large`, `--text-5x-large`) are gone from `_tokens.scss`. Consumers set type through
  the type roles (`--type-<role>-size`, `-weight`, `-line-height`). The color tokens
  `--text-secondary` and `--text-muted` are unchanged.
- **Breaking, `nexious-library/tokens`:** the `fontSize` export is removed. Native code reads
  `typeScale` or a `type` role instead.

#### Changed

- **Every library rule reads a type role.** The 146 size step uses move to the role for the
  element's job (labels, meta, badges and controls on caption; card and row titles on card title;
  panel and section headings on section title; headings h1 to h6 on page title, section title,
  card title and caption). Each lands on the size its alias already rendered, so nothing changes
  size.
- **`body` reads `line-height: var(--line-height-base)`,** so text with no type role reads 1.5
  instead of the browser's normal.
- **`npm run lint:css` is the type scale guard:** `font-size` allows only a type role size,
  `inherit` and `0`; `line-height` allows only `--line-height-base`, `--line-height-tight`, a type
  role line height, `inherit`, `normal` and `0`.

## [5.5.0-next.3] - 2026-12-12

### A button draws no border, except one outlined call to action (the owner's platform rule)

A minor release: one new class, and a visual change to every library button. No prop, class or
export is removed or renamed, but a `latest` publish restyles every button on the platform at once,
because the client installs `nexious-library@latest`, so it is the owner's call when it goes out.

#### Changed

- **`.btn-base` and `.nxs-btn` take `border: none`.** A button's fill, its label and the client's
  active button rule (the primary fill on `aria-pressed` or `aria-expanded`) carry it, since a dark
  edge around a filled button reads as unfinished.
- **Secondary and ghost rest on a `--surface-2` fill instead of a `--border` edge**
  (`.btn-secondary`, `.btn-ghost`, `.nxs-btn-secondary`, `.nxs-btn-ghost`), hovering to
  `--surface-2-hover`. Ghost keeps its `--elevation-1` lift on hover, which is what still sets it
  apart from secondary.
- **`.nxs-btn-danger` rests on `--danger-bg` and inverts on hover** (`--danger-bg` text on a
  `--danger-text` fill), so the hover keeps exactly the resting contrast in every theme. It used to
  be a `--danger-border` outline on a transparent fill.
- **The colored edges are gone** from `.btn-primary`, `.btn-danger`, `.nxs-btn-primary`,
  `.nxs-btn:disabled` and `.nxs-btn-disabled`.

#### Added

- **`.nxs-btn-outline`, the one bordered button,** for a secondary call to action set beside a
  filled primary: a 1px `--main-brand-color` outline and label on a transparent fill, hovering to
  `--brand-wash`, with the label and edge on `--main-brand-color-accent` in dark and Arcane. It
  matches the platform client's `.landing-cta-secondary`. Write `nxs-btn nxs-btn-outline`; it is a
  class rather than a `Variant` value so no consumer's exhaustive map over `Variant` breaks.
- **A forced colors fallback.** Under `forced-colors: active` every background is dropped, so
  `.btn-base` and `.nxs-btn` draw a 1px `ButtonBorder` edge there and nowhere else.
- **Contrast pins** in `a11y/contrast.test.ts`: `--text` on `--surface-2` and `--surface-2-hover`
  at AA in light, dark and Arcane.

## [5.5.0-next.2] - 2026-12-08

### Photo hero tokens, display families and an Image fallback (2026-12 item 461 Phase 1)

A minor release: seven new tokens and one new optional prop. No prop, class or export is removed or
renamed, and a consumer that passes no `fallbackSrc` renders exactly as before.

#### Added

- **New token `--hero-scrim`,** `rgba(0, 0, 0, 0.62)`, the flat layer between a photo hero and its
  white text. It is lifted from the 62 percent black scrims the platform client's poster and preset
  heroes paint today, and it is the same in every theme because the photo under it is. Native code
  reads it as `color.<theme>.heroScrim`.
- **New type role `--type-hero-*`,** above display: `--type-hero-size` is
  `clamp(var(--text-4x-large), 1.5rem + 3.5vw, 4rem)`, `--type-hero-weight` is `var(--font-bold)`,
  `--type-hero-line-height` is `1.05`. Native code reads it as `type.hero`, whose size is the clamp's
  floor (36px), since a native screen has one width and scales text by the OS setting.
- **New token `--lift-distance`,** `2px`, how far a navigational card rises on hover, the value
  the platform client hard codes today. Web only, so it has no native mirror.
- **`Image` and `Hero` take an optional `fallbackSrc`.** When `hero.url` fails to load, the image
  tries `fallbackSrc` once; when that fails too, or when it is absent or equal to the failed url, it
  shows its usual placeholder. It never loops, and the count starts over when `hero.url` changes.
  A missing `hero.url` still shows the placeholder straight away.
- **New display family tokens** for a tenant site's headlines, the families the owner approved on
  2026-12-08 (self hosted Fontsource packages under the SIL Open Font License 1.1, weights 600 and
  700): `--font-display-serif` is `"Fraunces", Georgia, var(--font-sans)`,
  `--font-display-geometric` is `"Outfit", var(--font-sans)` and `--font-display-soft` is
  `"Nunito", var(--font-sans)`. `--font-display` is `var(--font-sans)` until a consumer points it
  at one of the three. The library declares no `--font-sans` and loads no font file: the consumer
  declares the body stack and imports the families, and a consumer that declares no `--font-sans`
  gets no family from these tokens. Web only: native code loads a font by family name, so they
  have no native mirror.

#### Accessibility

- **White text on `--hero-scrim` measures 6.20:1 over pure white,** the lightest pixel any photo
  can have, so it clears 1.4.3 AA over every photo. `contrast.test.ts` pins it in every theme.
- **It also clears AA over the lightest approved photo of each of the ten looks,** measured as
  the photo's average color at its display crop and pinned at approval; the closest is the
  community look at about 9:1. A lighter photo added later updates that table.

#### Mirror note

- A consumer that mirrors the library tokens and checks them for parity copies the three new
  tokens (and the three hero role values) and the four display family tokens with equal values,
  or lists them as library internal.

## [5.5.0-next.0] - 2026-12-08

> **HOLD: do not publish latest before the client release that carries 2026-12 item 458 Phase 3.
> Every select changes look, and a latest publish of library staging would also ship 2026-12 item
> 403's work (74d6452, 805be1c) and the new select look under the current production client, whose
> own select rules sit on top of it.**

### Every select draws the Filled look (2026-12 item 458 Phase 1)

A minor release: every consumer's selects change look, and no prop, class or export is removed or
renamed.

#### Changed

- **The select element itself is styled by the reset.** Every `<select>`, the library `Select` and
  any bare select a consumer renders, drops the OS arrow and draws one chevron at the inline end, on
  a `--surface-2` fill with a 2px `--input-border` bottom edge and a rounded top. It stays full
  width at `--control-height`. Hover shows `--border` on the other three sides. A disabled select
  keeps its chevron on the shared disabled tint, with muted text; under `dir="rtl"` the chevron
  moves to the left.
- **New token `--select-chevron`,** an SVG data URI declared in the light, dark and Arcane theme
  blocks, its stroke each theme's `--text-muted`. It is library internal: only the library's own
  select reset reads it, so a consumer that mirrors the library tokens and checks them for parity
  lists it as library internal rather than copying it.
- **The native option list** takes `--surface` and `--text` instead of inheriting the select's fill.
- **The 4.x `.select` class and the `nxs-select-control` hook carry no rules.** Both stay on the
  element as hooks; their old width, padding, border and hover rules would outrank the element
  reset. `.select-wrapper` and `nxs-select` keep their layout.

#### Fixed

- **Descenders no longer clip in a select.** The select carries no block padding and pins the tight
  line height, so "Nobody" no longer renders as "Nobodv" at 36px.

#### Accessibility

- **A visible focus indicator on every select.** The reset no longer removes the outline: focus
  draws the library focus ring and turns the bottom edge the ring color.
- **The invalid edge (`aria-invalid="true"`) uses `--danger-text`,** at 6:1 or better on
  `--surface-2` in every theme, because that edge is the control's only boundary (1.4.11).
- **Forced colors** hands the control back to the platform, so the native arrow and a full border
  return when background images are dropped.

### The Compact pill, automatic on phones and touch, and `variant="pill"` (2026-12 item 458 Phase 2)

Part of the same minor release as the Filled select above: every consumer's selects change look
again on narrow screens and touch, and no prop, class or export is removed or renamed.

#### Added

- **`variant?: "filled" | "pill"` on `Select`.** The default, `"filled"`, is the Filled select.
  `"pill"` adds `nxs-select-pill` to the wrapper for the Compact pill: round, transparent, a 1px
  `--input-border` edge on every side, semibold text, sized to its content (never under 8ch, never
  wider than its container), 32px on a fine pointer. A bare `<select>` gets the same pill from
  `nxs-select-pill` on its wrapper.
- **New token `--select-pill-height`** (32px) in the control tokens, the opted in pill's desktop
  height. It rises to `--control-height-large` (44px) under the automatic pill queries. It is
  library internal like `--select-chevron`: only the library's select rules read it, so a consumer
  token parity check lists it as library internal rather than copying it.

#### Changed

- **Every select is the 44px pill on a viewport 770px or narrower or on a coarse pointer,**
  whichever matches first, with no prop: phones, tablets and touchscreen laptops at any width. The
  select and its wrapper fit their content, and a label stays above the pill.
- **The board card Move to select fits its content** instead of filling the card. It keeps its
  44px floor at every width, since it is the only way to move a card from a phone.

#### Accessibility

- **The pill's touch target is 44px** wherever it is automatic. Its edge is `--input-border` on
  every side (3:1 or better on the card surfaces in every theme, where `--border` is not), and its
  hover, focus and invalid states color all four sides: focus keeps the library focus ring, and an
  invalid pill's whole edge turns `--danger-text`. Forced colors hands the pill back to the platform
  like every select.

### Nothing scrolls sideways any more (2026-12 item 403 Phase 4)

A minor release: behavior a consumer can see changes, and no prop, class or export is removed or
renamed.

#### Changed

- **`PillNav` wraps.** Pills that do not fit drop onto a second row instead of scrolling the strip
  sideways. Every pill keeps its 44px tap floor and its inside focus ring; the strip takes the large
  radius so a two row track does not bow into a stadium.
- **`SectionedRail` on a compact screen wraps.** The icon strip above the body wraps onto a second
  row instead of scrolling sideways.
- **`EntryNavigator` wraps.** The gallery rail on a phone is rows of 64px thumbnails instead of a
  swipeable strip, and the strip layout (every non gallery entry group) wraps its tiles onto new
  rows, each tile as wide as its label needs.
- **`MetricRow` with `isScrollable` is a wrapping band.** The prop keeps its name for compatibility;
  its tiles now share each row from an even basis and drop to the next row, instead of holding one
  line that scrolled sideways. The prop's doc comment says so.
- **`Table` with `isStackedOnMobile` stacks by its own width.** The scroll box is now the
  `nxs-table` size container and the stacked layout switches on it at the tablet width (770px)
  instead of on the viewport, so a table in a narrow panel on a desktop turns into labelled cards
  too. A stacked table you see at a desktop width in a narrow column is this change.
- **The `ErrorMessage` dev panel wraps its code.** A long expected type and a code snippet keep
  their own line breaks and indentation and soft wrap a line too long for the panel, instead of
  scrolling sideways.
- **The `Calendar` week time grid fits its box.** The seven day columns share whatever width is
  left beside the hour gutter instead of holding a 7.5rem floor each, so Week on a phone or in a
  narrow panel no longer draws a sideways scroll bar. The grid scrolls on its block axis only and
  the day names stay pinned. A narrow column tightens its event and all day chip padding and cuts
  titles with an ellipsis (each block's full title and time stay in its accessible name), a long
  localized weekday short name ends in an ellipsis, and the "more" toggle clips its label the same
  way. Day and month views are unchanged.

#### Deprecated

- **`--calendar-day-min-width` is no longer read.** It set the per day floor that made the week
  body scroll sideways. A consumer that still sets it changes nothing and breaks nothing; drop the
  declaration at your convenience.

#### Added

- **`npm run lint:css` refuses a sideways scroller.** `declaration-property-value-disallowed-list`
  rejects `overflow-x` and `overflow-inline` of `auto` or `scroll` and an x axis
  `scroll-snap-type`. The Table's scroll box keeps `overflow: auto` (it is the sticky header's
  scrollport) under a written exception, and the rule does not read that shorthand.

## [5.4.1] - 2026-12-03

### Developer error messages say what failed, once (2026-12 item 428)

#### Fixed

- **Dev panels and dev warnings show in a Vite dev server.** The dev mode probe read off in the
  browser because its `typeof process` guard survived the bundler's replacement. It now reads the
  bare `process.env.NODE_ENV`, so your bundler decides: development shows them, a production build
  folds them away, and no bundler at all stays silent. `setDevMode()` and the `isDev` prop still
  override it. If you never saw a panel before, you may see some now.
- **`PaginateForm` with no `paginate` (or `[]`) shows its dev panel** instead of crashing with a
  bare TypeError on its first render.
- **`Header` with a menu and no `updateMenu`** no longer throws `updateMenu is not a function` on
  click; it warns once in development and the click just closes the menu.
- **`ButtonCancel` no longer throws** when its confirm dialog has no `onClick` or `onSubmit`; it
  warns once in development and does nothing for the missing call.
- **`CountDown` with no `targetDate`** renders the dev panel (nothing in production) instead of a
  "TARGET DATE NOT SET" heading that end users saw. It takes an optional `isDev` like the other
  components with a panel.
- The icon key hint no longer opens with "0, 1, 2": the internal digit glyphs are left out, the
  keys are alphabetical, and a close key is suggested ("Did you mean "check"?").

#### Changed

- **Headlines are whole sentences** that name the prop and, where it matters, the value:
  `<Header> is missing the required prop menu`, `<IconButton> icon.icon "chek" is not a
registered icon key`. A test of yours that pins the old wording needs updating.
- **The console prints each mistake once per page load,** however many instances repeat it, as
  one `console.warn` (headline, received, expected, shape, docs link) followed by a collapsed
  "How <Component> works" group with the example and common causes.
- **Misuse messages from `FieldDate`, `FieldTime`, `FormField`, `Form` and `CopyButton` moved
  from `console.error` to `console.warn`,** carry the `[nexious-library]` prefix, name the field
  or form and what the component did instead, and print in development only.
- The `Header` and `ErrorMessages` teaching specs were corrected, and `CountDown` gained one.

### A polished Table, a clean console in tests, and three markup fixes (owner request, no ledger item)

#### Fixed

- **`Navbar` keys a menu entry by `name` when it has no `menuId`.** `menuId` is optional on
  `MenuProp` and the Header docs make `name` the only required field, so a menu built to the docs
  gave every entry an undefined key and React warned about duplicate keys.
- **`DataList` keys an option by `value` when it has no `uid`,** for the same reason.
- **`HoursOfOperation` draws valid table markup.** Its title and subtitle now share one `caption`
  (HTML allows one per table) as two lines, and its footer note is a cell spanning every day
  instead of a `caption` inside `tfoot`, which HTML does not allow. The classes `table-title`,
  `table-subtitle` and `table-footer-caption` are unchanged; an empty title and subtitle draw no
  caption, and an empty footer note draws no `tfoot`.

- **`Table` reads as a table, not a spreadsheet.** The four sided cell grid is gone: rows keep the
  stripe, the header keeps its hairline, and one rule closes the table and opens its footer. A body
  row header no longer carries the header fill, body cells align on their first line (baseline) so
  a short cell sits level with a wrapped one, and column labels take `--text-secondary`. Borders go
  to width 0 rather than `none`, so a consumer that wants its lines back sets only a width.
- **A stacked `Table` on a phone is a set of even cards.** Every card shares `--surface` (the
  stripe no longer grays every second card), the row header is the card's title with no label and
  a rule under it, and each label sits over its value at the card's full width. The stacked empty
  message is centered again.

#### Changed

- The test suite prints nothing to the console: the ErrorMessage tests silence the dev report
  they trigger on purpose, the Field fixtures pass `handleCheckbox` the way Form does, and the
  Calendar test clicks through `fireEvent`.
- This CHANGELOG names 5.3.0 and 5.4.0 correctly: item 326 is 5.4.0, and the Footer credit row is
  5.3.0.

## [5.4.0] - 2026-12-03

### Image picker takes a drop or a paste (2026-11 item 326 Phase 2)

#### Added

- **`UploadFile` takes an image dropped on it or pasted into it** in its default render, through
  the same path as a picked file: it previews and reaches `onSelect`. Only the first image of a drop
  or a paste is taken; a non image is ignored with no message, the way the picker refuses it. A
  drag of files outlines the field with the focus ring (`.field-upload-dragging`) and stays steady
  while crossing its buttons.
- **`UploadFileProps.dropHint`** (default "or drop an image here") and **`FormFieldWords.dropHint`**,
  which fills it in a Form's file field. The hint is hidden on touch screens, where nothing can be
  dropped.

#### Changed

- A disabled `UploadFile` takes no drop or paste, and still cancels a file drop so the browser does
  not open the file in place of the page. A text paste, or a drag that carries no files, is left
  alone. `renderTrigger` mode takes neither and draws no hint, exactly as before.
- Every consumer's default `UploadFile` shows the English drop hint on its next install until it
  passes `dropHint` (or `fieldWords.dropHint` through Form).

#### Accessibility

- The small x on the preview is named by `removeLabel` instead of announcing its glyph, so it reads
  the same as the remove button beside the picker.
- The preview image's alt is the field label instead of the field name followed by "image value".
- In `renderTrigger` mode the hidden input's fallback name reads `selectLabel` instead of the English
  constant, so a localized consumer's input is named in its language.

### Required markers on Form fields (2026-11 item 326 Phase 1)

#### Added

- **A field named in `schema.required` shows a required marker before any submit.** Its label
  draws a red asterisk (`.label-required`, colored `--danger-text`) followed by a visually hidden
  word, and its control carries `aria-required="true"`. Optional fields render exactly the markup
  they rendered before.
- **`FormFieldWords.required`** (default "required") is the word a screen reader hears in place of
  the asterisk, so a consumer passing `fieldWords` translates it with the rest of Form's words.
- `isRequired` on `FormFieldProps`, `LabelProps`, `FieldShellProps`, `InputProps`,
  `NumberInputProps`, `InputCheckBoxProps`, `SelectProp`, `FieldTimeProps`, `FieldDayProps`,
  `AuthFieldProp` and `UploadFileProps`, plus `requiredLabel` on `LabelProps`, `FieldShellProps`,
  `InputCheckBoxProps` and `UploadFileProps`, for consumers that render these controls directly.
- `Button` passes an `aria-labelledby` prop through to its element.

#### Accessibility

- `aria-required` is set only where the role allows it: native inputs, textareas, selects and the
  checkbox. The date trigger and the DataList render buttons, so they rely on the hidden word in
  the label, which every required field carries.
- No native `required` attribute is added, so the browser never shows its own tooltip or blocks
  the submit ahead of Form's validation, which still draws its error on a failed submit.
- A required file field's choose button is named by its own words followed by the field label
  ("Choose a file Logo required"), because the label points at the hidden input a keyboard never
  reaches.
- A repeating group's fields never show the marker, even when their name is in `schema.required`.

#### Changed

- **Every consumer form with `schema.required` shows the marker on its next install,** with the
  English word "required" for screen readers until the consumer passes `fieldWords.required`.

## [5.3.0] - 2026-11-25

### Footer credit row (2026-11 item 431 Phase 2)

#### Added

- **`Footer` takes `credit`** (`FooterCredit`, exported from `nexious-library`): `{ label, links }`
  draws a smaller second row under the footer links, such as a platform's "Built on" line with its
  legal links. The links go through `safeUrl` and open in the same tab like the footer's own.

#### Accessibility

- The credit row is its own `nav`, named by its visible `label` through `aria-labelledby`, so its
  accessible name is the consumer's translated words. A footer without `credit` renders exactly the
  markup it rendered before.

## [5.2.0] - 2026-11-25

### Form words a consumer can translate (2026-11 item 410)

#### Added

- **`Form` takes `fieldWords`** (`FormFieldWords`, exported from `nexious-library`): the words its own controls
  draw that no field label covers, the file picker's choose and remove buttons and preview caption,
  the entry switcher's count line, tile names and empty word, the add button's hints and the remove
  question's opt out. Each word left off keeps its English default, so a form passing nothing renders
  what it rendered before.
- **`UploadFile` takes `removeLabel` and `previewLabel`** beside `selectLabel`, which now also names the
  hidden input when there is no `label`.
- **`EntryNavigator` takes `formatCount`, `formatPosition` and `emptyLabel`.** Where the numbers stand
  in "2 of 20" differs by language, so the two that carry numbers are formatters.

## [5.1.0] - 2026-11-21

### ProgressRing, a percent as a circular arc (2026-11 item 387 Phase 1)

#### Added

- **`ProgressRing`** (`nexious-library` and `nexious-library/@nxs-molecules`), lifted from the
  client's Study `StudyProgressRing` so Study and Job Hunt draw one ring. `value` is clamped to 0
  to 100 and rounded; `label` is required and the whole ring is one `role="img"` named
  "label: value"; `size` is `small` (default), `large` or `hero`; `valueText` replaces the printed
  and spoken percent ("3 of 5"); `children` show inside the hero ring in place of its default label
  caption (non interactive text only, because they sit inside the image); `className` and
  `classNames.root` like the other molecules. The arc is drawn with stroke-dasharray attributes
  from 12 o'clock and the value is HTML outside the viewBox. `ProgressRingProps` and
  `ProgressRingSize` are exported. Styles are the new `nxs-progress-ring` block.
- **`--progress-ring-arc`** (`color.<theme>.progressRingArc` in `nexious-library/tokens`): the
  brand in light and Arcane, the brand accent in dark, where the indigo measured 2.49:1 on the
  track. `contrast.test.ts` asserts the arc at 3:1 on `--surface-2` and `--card-bg` in all three
  themes.
- **`--progress-ring-size-small`, `-large`, `-hero` and `--progress-ring-caption-max`** (2.25rem,
  3.5rem, 6.5rem, 4.75rem), the ring's geometry, web only like the row heights.

Consumers that mirror the token layer (the client's vars.css and theme.css) add these five tokens
in the same release, or the client parity test fails.

### UploadFile can hand its picker to the consumer's own element (2026-11 item 385 Phase 3)

#### Added

- **`UploadFile` `renderTrigger`.** An optional function that receives `{ openPicker, isDisabled }`
  and returns the consumer's trigger, so an image can be its own picker (the page editor's in
  place image control). In this mode UploadFile draws only its hidden input and the consumer's
  element: no label, choose button, remove buttons or preview. `onSelect` fires only when a file is
  picked and always with a `File`, `value` is not echoed back, no object URL is created (the
  consumer draws and revokes its own preview), and the input is cleared after each pick so the same
  file can be picked again. The consumer renders a real `<button type="button">` that calls
  `openPicker` and names it. `UploadFileTriggerProps` is exported beside `UploadFileProps` from
  `nexious-library/@nxs-molecules`. Additive; without the prop UploadFile renders and behaves
  exactly as before, which the new `UploadFile.test.tsx` pins for the Form's file field too.
- **A Storybook entry for `UploadFile`** with the default control and the image as trigger.

### MetricRow tiles can name who a value belongs to (owner request, no ledger item)

#### Added

- **`MetricRowEntry.subject`.** An optional node rendered as `.nxs-stat-subject` on its own line
  under the value (the top scorer's name beside their score), so a name with no length limit never
  sits in headline type. Shown only with a value. Additive; no existing entry changes.

### A quarter rem more vertical space in every stack (owner request, no ledger item)

#### Added

- **`--space-stack-extra` (0.25rem, `space.stackExtra` in `nexious-library/tokens`).** Added to the
  row gap of every shared vertical stack, so the space between stacked components and text is
  tuned in one place.

#### Changed

- **The row gap of `.nxs-card`, `.nxs-card-header`, `.nxs-card-body`, `.nxs-list-row-body`,
  `.nxs-stat`, `.nxs-metric-row`, `.nxs-grid-section`, `.nxs-grid-section-titles`,
  `.nxs-activity-list-text`, `.nxs-rank-list-text`, `.nxs-toggle-row-text`, `.nxs-select-card`,
  `.panel`, `.panel-body`, `.section`, `.field-shell`, `.form-field-container`, `.form-field`,
  `.settings-card` and `.post-detail` grows by `--space-stack-extra`.** Column gaps are unchanged.

### Stat tiles draw no frame (owner request, no ledger item)

#### Changed

- **`MetricRow` tiles (`.nxs-stat`) lose their border, fill, radius and padding.** The band always
  sits inside a panel or card, and a bordered tile there is a card inside a card. The grid gap
  alone now separates the tiles, and the value sits on the parent's surface. On a phone the two
  column band takes `--space-large` between rows and `--space-medium-small` between columns, so a
  stat's hint never runs into the label below it. A caller that wants a framed tile now draws the frame itself.

### Design tokens (2026-11 item 51)

These entries land after the 5.0.0 publish. The library's token layer becomes the canonical source
for the platform (root CLAUDE.md rule 24), carrying the platform's own values in light, dark and a
new Arcane theme. The 5.0.0 notes further down are still waiting to be rolled under their own
heading by the release.

#### Added

- **`nexious-library/tokens`, a framework free token module.** Plain constants with no import of
  any kind, for native code that cannot read CSS custom properties: `space`, `fontSize`,
  `fontWeight`, `lineHeight`, `type`, `radius` and `layout` as px numbers (plus `layout.measure`
  as `"65ch"`), `shadow` as strings, and `color.light`, `color.dark` and `color.arcane`, each the
  cascade an element sees. `ThemeColors` and `ThemeName` are exported with it. A parity test fails
  when a value here and its SCSS token disagree.
- **Type roles.** `--type-display`, `--type-title-large`, `--type-page-title`,
  `--type-section-title`, `--type-card-title`, `--type-body`, `--type-body-small` and
  `--type-caption`, each as `-size`, `-weight` and `-line-height`, on two new scale steps,
  `--text-4x-large` (2.25rem) and `--text-5x-large` (3rem).
- **Layout tokens.** `--content-max` (1120px), the one page content width, and `--measure`
  (65ch), the body copy line length.
- **The Arcane theme.** An `.arcane-mode` block layered on dark (light, then dark, then Arcane),
  with its raw `--arcane-*` palette on `:root`.
- **Shared tokens the platform already used:** `--main-border-color`, the teal `--accent` set
  (`--accent`, `--accent-hover`, `--accent-strong`, `--accent-wash`), `--section-tint`,
  `--on-brand-accent-color`, `--danger-fill-color`, `--focus-ring-wash` and the `--color-*`
  aliases, each with its dark value.

#### Changed

- **Token values now match the platform.** Light `--border` (`#8290a5`), `--input-border`
  (`#748399`), `--text` and `--primary-text-light-mode-color` (`#0f172a`), `--text-secondary`
  (`#475569`), `--pending-accent-color` (`#f5cf90`) and `--max-card-width` (400px); dark
  `--border` (`#5b6982`) and `--input-border` (`#64748b`). Dark no longer deepens the three
  shadows, so it inherits the light ones. `--success-accent-color` and `--danger-accent-color`
  keep the library's values, because white labels sit on both.
- **Two raw font sizes are on the scale.** The `StepProgress` step number moves from 0.72rem to
  `--text-extra-small` (0.75rem), and the empty `PreviewHero` from `xx-large` to
  `--text-3x-large` (1.875rem). Every raw spacing value is now a space token or an exact `calc()`
  of one, so nothing else moves.
- **The `StepProgress` dot label follows the brand (a scope exception outside the lint pass).**
  The current and done step numbers read `--on-brand-color` instead of
  `--primary-text-dark-mode-color`: white on indigo as before, and dark ink on Arcane's violet,
  where the old near white label measured 2.60:1.
- **Stylelint errors on a raw font-size and on raw padding, margin and gap,** every longhand
  included, alongside the existing hex and radius rules, and CI now runs `npm run lint:css` as a
  hard gate.

#### Accessibility

- **Control boundaries clear WCAG 1.4.11.** The new light `--border` measures 3.24:1 on white and
  the dark one 3.08:1 on the dark surface, where the old values were far under 3:1. The contrast
  suite now asserts every pair on the Arcane theme too.

### 5.0.0 notes

This release is a major one and publishes as 5.0.0 (2026-11 item 337, the library component
migration; the release script sets the number). The library becomes the home of the platform's
buttons, cards, rows, tables, selects, search, rails, menus and paging, each under an `nxs-` class
family with a jest-axe test, a keyboard test where it is interactive, a story and a register
record. It is a major because the unexported 4.x `Table` changed shape, `Card`, `Select` and
`SearchBar` gained new classes beside their old ones, and the library's own buttons now render the
`nxs-btn` classes. Every existing export keeps its props and the classes a consumer already styles,
so a consumer that changes nothing renders as before apart from the library's own buttons taking the
`nxs-btn` look.

#### Added

- **A built in view switch and a year view on `Calendar`.** Pass `views` (for example
  `["week", "month", "year"]`) and the calendar renders a Day, Week, Month, Year pill switch over
  itself and moves between them on its own; `onViewChange` reports each change. Without `views`
  nothing new renders. The new `year` view shows twelve mini months with event days filled, today
  ringed and a count per month; a month opens the month view, and the year steps with Previous
  year and Next year. `CalendarYearView` and `CalendarYearViewProps` are exported, and
  `CalendarLabels` gains `viewSwitch`, `viewDay`, `viewWeek`, `viewMonth`, `viewYear`,
  `previousYear`, `nextYear` and `yearMonthEvents`. `CalendarViewMode` gains `"year"`.

- **`CalendarLabels` names the month view's buttons.** New optional `previousMonth`, `nextMonth`,
  `firstMonth` and `lastMonth`, plus `today` on the go to today button above every view, so the
  icon only controls have real names and tooltips a consumer can localize. `CalendarNavProps` gains
  an optional `buttonNames`.

- **The `nxs-btn` button family.** `Button`'s `variant` and `size` now also emit `nxs-btn`,
  `nxs-btn-<variant>` and `nxs-btn-<size>` (`small`, `medium`, `large`), styled from the platform
  client's `cu-btn` look with tokens only: primary, secondary, tertiary, danger and ghost, plus
  `nxs-btn-icon` (a square for one glyph), `nxs-btn-block` and `nxs-btn-disabled`. They render
  BESIDE the 4.0.0 `btn-base`, `btn-<variant>` and `btn-<size>` classes, which stay. A `Button` with
  neither a variant nor a size still renders exactly its `className`. `NXS_BUTTON_BASE_CLASS`,
  `NXS_VARIANT_CLASS` and `NXS_SIZE_CLASS` are exported next to `VARIANT_CLASS` and `SIZE_CLASS`.
  Three tokens gain defaults: `--on-brand-color`, `--min-button-width` and `--button-disabled-text`.
  This is part of the 5.0.0 major release (2026-11 item 337).

- **`Card` takes a props API on the `nxs-card` recipe.** Without `data`, `Card` renders the
  platform client's `cu-card` look with tokens only: optional `media` on top, a `title` rendered as
  a heading at `headingLevel` (3 by default, 2 to 6), a `subtitle`, the children as the body and a
  `footer` of actions, on a `div`, `article` or `li` (`as`), with an `isSelected` look. A card is
  never a button itself: to make one clickable, put a link or button with the `nxs-card-link` class
  in its title, and its overlay covers the card while the footer's controls stay pressable. With
  `data`, `Card` renders exactly the 4.x `div.card` markup with CardHeader, CardBody and its CTAs,
  unchanged. `CardContentProps` and `CardHeadingLevel` are exported beside `CardProps`. Part of the
  5.0.0 major release (2026-11 item 337).

- **`ListRow`, one row of a list.** `lead`, a body of `title`, `subtitle` and children, `meta` and
  `actions` slots, `isDense`, `isSelected`, an optional `headingLevel` for the title and `as` (`div`
  or `li`), styled as `nxs-list-row` from the platform client's `cu-list-row`. Rows sit in an
  `nxs-list-row-group`, which draws the dividers, and a row is navigable through a child link or
  button with the `nxs-list-row-link` class. `ListRowProps` is exported.

- Three tokens gain defaults for the card ladder: `--surface-edge`, `--surface-2` and
  `--surface-2-hover`, each the platform client's light and dark value.

- **`Table`, the library's data table, is exported with `TableHeader`, `TableBody` and
  `TableFooter`.** Pass `columns` (`key`, `header`, `label`, `align`, `isSortable`, `sortDirection`,
  `isRowHeader`) and `rows` whose cells are React nodes, so a cell can hold a link, a badge or a
  button. It renders one `caption` (visible, or screen reader only with `isCaptionVisible={false}`)
  that also names a focusable scroll region, `th scope` on every header, `aria-sort` on sortable
  columns with a real sort button when `onSort` is passed, `isDense`, `isStackedOnMobile` (rows
  restack into labelled cards on a phone), a `footer` of the caller's rows and the caller's
  `emptyState` in one cell spanning every column. It has no copy of its own. Styled as `nxs-table`
  from the platform client's orders table. `TableProps`, `TableColumn`, `TableRowData`,
  `TableSortDirection`, `TableAlign`, `TableHeaderProps`, `TableBodyProps` and `TableFooterProps`
  are exported. Part of the 5.0.0 major release (2026-11 item 337).

- **`Select` selects by value and takes option groups.** New optional `value` (the control is
  driven by an option's value; without it `active` works exactly as before), `groups` (rendered as
  `optgroup` after `list`), `labelId` (named by a label the caller already renders) and
  `clearLabel` (the clear button's name, "Clear selection" by default) and `thumbnailAlt` (the
  selected option's thumbnail alt text, "selection thumbnail" by default). It renders `nxs-select`
  on the wrapper and `nxs-select-control` on the control BESIDE `select-wrapper` and `select`, and
  `nxs-select-clear` beside `btn-icon`. Every `nxs-select` rule carries zero specificity, so the
  form reset, the 4.x rules and a consumer's own rules all win and an existing select renders
  exactly as before. `SelectOptionGroup` is exported.

- **`SearchBar` renders `nxs-search` and `nxs-search-input` and can announce a result count.** The
  classes sit before the caller's `className` and `inputClassName`, which stay, and in this release
  they are hooks with no rules of their own, so an existing search box renders exactly as before.
  Pass `resultCount` to announce how many
  results the search leaves in a polite status region; `formatResultCount` localizes the sentence
  ("1 result" and "4 results" in English by default).

- **Navigation pieces: `SectionedRail`, `PillTabStrip`, `PillNav`, `MobileTabBar` and
  `MoreSheet`.** Ported from the platform client's dashboard rail, pill tabs, plugin tab strip and
  compact viewport nav, with every string and glyph passed in. `SectionedRail` draws sections
  under overlines either as ONE vertical roving tablist (`semantics="tablist"`, the default) or as
  a nav of links with `aria-current` (`semantics="nav"`), with `activeId`, a separate `focusId`
  for the tab stop, `itemElementId`, `panelId`, `onKeyDown`, a `renderPing` slot for attention
  badges, a `footer` and a `linkComponent` that receives `to`. `PillTabStrip` is the pill tablist
  that swaps panels; `PillNav` is the same pills as route links, kept apart from it.
  `MobileTabBar` is the bottom tab bar with a More button outside its tablist and its height
  published on the root (`heightProperty`); `MoreSheet` is the modal sheet behind More. Styled as
  `nxs-rail`, `nxs-pill-tabs`, `nxs-pill-nav`, `nxs-tabbar` and `nxs-more`. A `--rail-width` token
  (240px) is added. `NavItem`, `NavSection`, `NavPingProps`, `NavLinkComponent`, `RailSemantics`,
  `SectionedRailProps`, `PillTabStripProps`, `PillNavProps`, `MobileTabBarProps`,
  `MobileTabBarMore` and `MoreSheetProps` are exported. Part of the 5.0.0 major release (2026-11
  item 337).

- **`BoardCard` and `EventCard`, on `Card` and `ListRow`.** `BoardCard` is one kanban card
  ported from the platform client's task, order, job and ticket board cards: a `title` heading
  (`headingLevel`, 3 by default), `meta`, `badges` and children in the body, and a Move to `Select`
  in the footer that lists `moveOptions` without the `currentColumn` and fires `onMove` with the
  chosen value; it is left out with one column, no `onMove` or no `moveLabel`. Dragging stays with
  the caller, which wraps the card in its own draggable element; `isDragging` dims it. `EventCard`
  shows one event from a view model (`title`, `start`, `end`, `isAllDay`, `location`, `badges`,
  `href`) as a card (`density="card"`, an `article` by default) or a row (`density="row"`), with
  every date in a `time` element carrying a machine readable `dateTime` and its text from the
  caller's `formatDate`, so no locale or time zone is baked in. A bare YYYY-MM-DD start is read as
  that local day. `rangeSeparator`, `allDayLabel`, `locationLabel`, `linkComponent`, `actions` and
  `lead` are optional. Styled as `nxs-board-card` and `nxs-event-card`. `BoardCardProps`,
  `BoardCardMoveOption`, `EventCardProps`, `EventCardEvent` and `EventCardDatePart` are exported.
  Part of the 5.0.0 major release (2026-11 item 337).

- **`ActionMenu`, `Pager`, `LoadOlderButton` and `MetricRow`, ported from the platform client.**
  `ActionMenu` is the shared dropdown: a trigger with `aria-expanded` and a `role="menu"` panel of
  `entries` (`id`, `label`, `isDanger`, `isDisabled`, `hint`, and either `href` or `onSelect`),
  aligned to the trigger's `end` edge by default or its `start`, styled as `nxs-menu` (the client
  rendered a plugin's `study-ws-menu` classes). `Pager` is the previous and next pager under a paged
  list with a status sentence from the caller's `formatStatus`, styled as `nxs-pager`.
  `LoadOlderButton` pages a transcript or list for more history and renders nothing once there is
  none, styled as `nxs-load-older`. `MetricRow` is the band of stat tiles (`label`, an already
  formatted `value`, a `delta` toned by `trend`, a `hint` and `emptyText` for a metric with no
  number), with `isScrollable`, a `trailing` cell and an optional group name, styled as
  `nxs-metric-row` and `nxs-stat` from the client's `cu-metric-row` and `cu-stat`. None of them
  carries copy of its own. `ActionMenuEntry`, `ActionMenuProps`, `PagerProps`,
  `LoadOlderButtonProps`, `MetricRowProps`, `MetricRowEntry` and `MetricTrend` are exported. Part of
  the 5.0.0 major release (2026-11 item 337).

- **Twelve more components ported from the platform client, every string passed in.**
  `AttentionRow` is one attention item on `ListRow` whose link name leads with the caller's severity
  word, with an optional dismiss outside the link. `AnnouncementCard` is the official update as an
  `nxs-card` with a badge, an optional new tab link and a dismiss that disables after one press.
  `RankList` is ranked rows with a caller formatted figure and an empty label. `BarChart` is bars as
  one named image with a tick per bar, collapsing past `maxTickLabels` to a first and last label plus
  a visually hidden table of every value. `ActivityList` is recent activity rows whose timestamp the
  caller's `formatTimestamp` prints. `StatusPill` is a status word in one of five tones with an
  optional glyph. `DiscountNote` is one money line under a total. `GridSection` is a titled section
  over a `CardGrid` whose heading takes focus through a forwarded ref, or an empty hint.
  `StripeReadyGate` is the no store and unfinished Stripe states in front of a money surface, the
  content view only while Stripe is unfinished. `ToggleSwitch` is an on and off switch, `ToggleRow`
  its labelled settings row, and `LegalConsentCheckbox` the agreement sentence with two real links
  and an alert error. Links take `linkComponent` (receiving `to`) and go through `safeUrl`. Each is
  styled under `nxs-` classes (`nxs-attention-row`, `nxs-announcement-card`, `nxs-rank-list`,
  `nxs-bar-chart`, `nxs-activity-list`, `nxs-status-pill`, `nxs-discount-note`, `nxs-grid-section`,
  `nxs-switch`, `nxs-toggle-row`, `nxs-consent`), and their props types are exported. Part of the
  5.0.0 major release (2026-11 item 337).

- **`StatusBadge` and `SkeletonRows`, ported from the platform client.** `StatusBadge` is one rung
  of a caller's ladder (a tier or a role) on `StatusPill`: the word, an optional glyph, a tooltip,
  and a `nxs-status-badge-<tier>` hook whose colors the caller sets through
  `--nxs-status-badge-bg`, `-fg` and `-border`; with no word it renders nothing. `StatusPill`
  gains an optional `title` for that tooltip. `SkeletonRows` is placeholder rows shaped like the
  real ones, one bar or pill per caller column on its grid track, folding to two columns below the
  tablet breakpoint (`nxs-skeleton-rows`). `Skeleton` is unchanged. `StatusBadgeProps`,
  `SkeletonRowsProps` and `SkeletonRowsColumn` are exported. Part of the 5.0.0 major release
  (2026-11 item 337).

- **`ErrorMessage` gains a user facing mode.** Pass `message` (and an optional `className`) for a
  `role="alert"` line that renders in every build, reconciled from the client's own `ErrorMessage`
  rather than shipped as a second component. Passing `error` renders the dev only teaching panel
  exactly as before. `DevErrorMessageProps` and `InlineErrorMessageProps` are exported. Part of the
  5.0.0 major release (2026-11 item 337).

#### Fixed

- **Month view event counts land on the right day.** A `"2026-06-18"` event was read as midnight UTC,
  so for anyone west of Greenwich its count showed on the 17th. The month grid now reads the wire
  date as a local day, through the same `localDayFromWire` the week view already used.
- **Last month of the year lands on December.** The month view's last button went to January of
  the next year.
- **Today and selected tiles stay readable in a dark theme.** Their light yellow fills now carry
  dark ink (9.4:1 and 8:1) instead of inheriting a dark theme's near white text (about 1.1:1).
- **A day's event count is one badge under its number.** It drew one glyph per digit on the same
  spot, so 12 read as a smudged 2, and it overhung the neighbouring tile. Counts past 99 show 99+.
- **The week view opens with its first hour label in full** instead of half under the sticky head.

#### Accessibility

- Every `nxs-btn` shows the shared focus ring on keyboard focus only, reaches a 44px target at
  phone width, keeps color only transitions that switch off under reduced motion, and takes the
  lighter brand accent for tertiary text on dark surfaces, where the base indigo measured about
  2.7:1.

- `Card` and `ListRow` are never `role="button"`: their link or button child carries the name,
  takes the focus ring (drawn around the whole card or row) and keeps the actions as separate tab
  stops. A linked row keeps the 44px target in both densities, and the selected card and row move
  their quiet text to `--info-text`, which clears AA on the info fill in both themes.

- A week or day header button's name now opens with the text it shows ("Fri 11, Friday,
  September 11, 2026"), meeting WCAG 2.5.3, and carries Today in the name; the hidden span it
  replaces never reached a screen reader because `aria-label` overrides content.

- **`Select` with a visually hidden label is named by the label, not the field name.** With
  `hideLabels` and a `label`, the control's fallback `aria-label` is now the label text; with no
  label at all it is still `name`, and with `labelId` there is no `aria-label`.

- **The navigation pieces keep one tab stop and walk with the arrow keys.** `SectionedRail`,
  `PillTabStrip` and `MobileTabBar` give exactly one item `tabIndex` 0 (`focusId`, then the active
  item, then the first, so a rail with nothing selected stays reachable), move focus and selection
  with either arrow axis, Home and End, and walk a rail across its sections because the overlines
  are plain paragraphs inside one tablist. More sits outside the tab bar's tablist so the arrows
  never land on it. `PillNav` and a `nav` rail mark the current link with `aria-current="page"`.
  `MoreSheet` is a named modal that traps focus, closes on Escape and the scrim, locks the page and
  returns focus to More. Badges render inside each item after its label, so the name composes.
  Every item keeps a 44px target (48px in the tab bar and sheet).

- **The board and event cards keep their controls real.** `BoardCard` is never a button or a tab
  stop itself: its opener is the caller's link or button in the title and its Move to select is the
  single pointer alternative to dragging (WCAG 2.2 SC 2.5.7), named by `moveLabel`, with a 44px
  floor because it is the only way to move a card from a phone. `EventCard`'s default range
  separator is a glyph hidden from speech, so a caller passes `rangeSeparator` to have the range
  read aloud, and `locationLabel` is read before the location by a screen reader only.

- **The menu, the pagers and the stat band are usable without sight or a mouse.** `ActionMenu`
  focuses its first entry on open, walks with the arrows, Home and End, closes on Escape, Tab and an
  outside press and returns focus to its trigger before an entry runs, so a dialog the entry opens
  hands focus back to the trigger; a disabled entry stays focusable through `aria-disabled` so it is
  still announced, and every entry keeps a 44px target. `Pager` is a named nav whose page status is
  a polite live region and whose ends disable natively. `LoadOlderButton` is `aria-busy` while it
  loads. `MetricRow` speaks a delta's direction through `trendLabel`, because its tone is color, and
  takes the brand accent for its value on dark surfaces, where the base indigo measured about 2.7:1.

- **The second Phase 5 batch keeps state off color alone and names every control.** `ToggleSwitch`
  is a native button with `role="switch"` and `aria-checked`, named by a required `label`, and its
  knob stops moving under reduced motion. `StatusPill` requires its word. `BarChart` gives a screen
  reader every value through its ticks or a hidden table. `LegalConsentCheckbox` underlines its
  links and ties its alert error to the input. `GridSection`'s heading can take focus so a jump to
  it is announced. The dismiss controls on `AttentionRow` and `AnnouncementCard` are separate named
  tab stops.

- **`StatusBadge` never shows a raw key and `SkeletonRows` stays silent.** `StatusBadge` requires
  its word (no word, no badge) and hides its glyph from speech; its tooltip is supplementary.
  `SkeletonRows` is `aria-hidden` and owns no live region, so the caller's one status region
  announces the load once instead of a screen reader walking empty bars.

#### Changed

- **The library's own buttons render the `nxs-btn` family.** SubmitButton (primary), ButtonCancel
  (secondary), CTA (primary large), CartCancelRow, UploadFile, PasswordChecker, ShowAuthTips,
  CopyButton, GoBackButton, AuthField's password toggle, CalendarEventList, CloseHeader,
  ConfirmDialog, CancelDialog, PaymentMethods, Dialog's close button and Form's preview button now
  carry the `nxs-btn` classes, so a library Form's submit and cancel, a confirm dialog and a call to
  action take the platform's button look. Each keeps exactly the classes it had (`btn-main`,
  `btn-cancel`, `btn-cta`, `btn-danger`, `btn-submit`, `btn-active`, `btn-payment`,
  `btn-dialog`) beside the new ones and gains none of the 4.0.0 `btn-base` or `btn-<variant>`
  classes, so a consumer's rules on those match exactly what they matched before. CTA still hands
  its `onClick` the click event on both its label and its icon branch.

- Month view weekday headers print three letters (Sun, Mon) with the full name for screen readers,
  so no column truncates; the gap under them is halved; day numbers sit on one line at the top of
  every tile. The default tile title for a day with no events is "No events" (it said "no events
  today" on every day).

- **`SelectCard`'s default root sits on `nxs-card`.** It renders `nxs-card nxs-card-nav
nxs-select-card` when it is a link or a button and `nxs-card nxs-select-card` when inert, so the
  inert tile takes the card's hover tint. A `classNames.root` still replaces the whole default, so
  a consumer with its own card classes gets none of the new ones.

- **The unexported 4.x `Table` takes the columns and rows API.** Its `headerData`, `list` and
  `bodyData` props, its hardcoded "No data available" and its second caption are gone, along with
  `TableBody`'s `data` and `TableFooter`'s `data` props. None of the three were reachable from the
  package entry before this release. `TableHeader` still accepts its 4.x `data` and
  `numericColumns`, which `HoursOfOperation` renders unchanged, and gains `missingDataMessage` to
  replace its English "No header data available" when `data` is missing.

#### Deprecated

- The legacy `.btn-main`, `.btn-cancel`, `.btn-cta` and `.btn-danger` rules. They keep rendering
  and styling exactly as before, and are removed in a later release once consumers have moved to
  the `nxs-btn` classes (2026-11 item 339).

## [4.7.0] - 2026-11-10

#### Fixed

- **`HintButton` opens its panel.** The panel rendered only while a `data` prop was set, and
  `ItemDetail` never passed one, so every hint toggled `aria-expanded` and showed nothing. It now
  follows the toggle alone.
- **The hint panel stays on screen and reads as a panel.** It sits in the flow under its toggle
  with a surface, border and shadow from the design tokens, instead of floating at `left: 50%` with
  no background, which ran off a phone screen and drew its text over the page.

#### Added

- **`HintButtonProps`**, exported, with `toggleLabel`, `closeLabel` and `label`, so the toggle's
  name, the close button and the panel's fallback name can be localized. English defaults are
  unchanged. `ItemDetail`'s `hint` passes `toggleLabel` and `closeLabel` through.

#### Changed

- **`HintButton` takes `HintButtonProps` instead of `ButtonProps`.** It only ever read `title`,
  `body` and the dead `data` gate, so a caller passing another `ButtonProps` field now gets a type
  error. The platform client uses it only through `ItemDetail` and passes none.

#### Accessibility

- **A hint title is text, not an `h2`,** so a hint beside a form label or a table row never adds a
  heading to the page outline. The panel is still named by its title.

## [4.6.1] - 2026-11-06

#### Accessibility

- **Repeating `Form` entries get their own control ids.** A card field that reused a top level name
  rendered a second `id="title"` or `id="body"`, so its label bound to the top level input. A card's
  control, label and error node now use `<name>-<groupName>-<position>`, for example
  `title-sections-2`. Top level fields, standalone controls, `name` attributes, the submit payload
  and every public prop are unchanged. A consumer that selected a repeated field by `#name` must
  select by `[name="..."]` instead.

## [4.6.0] - 2026-11-05

#### Added

- **`SearchBar`, the one debounced search box.** It holds the typed text itself and calls `onChange`
  once, `SEARCH_BAR_DEBOUNCE_MS` (300ms) after the last key press, so typing re-renders only the box
  and never the page behind it. Clearing and Enter apply at once, unmount cancels a pending commit,
  and a `value` changed from outside replaces the text. Labelled and a `search` landmark; the copy
  comes from props. `Input` gains optional `onKeyDown` and `autoComplete` props; every existing
  caller keeps `autoComplete="on"`. `SearchBarProps` is exported from the package entry.

## [4.5.0] - 2026-11-04

#### Added

- **`MotionProvider` and `useMotion`, the one motion primitive (design language 5.9, item 51 motion
  extension Phase 1).** `useMotion()` returns `enter()`, `exit()`, `stagger(index)` and
  `exitDurationMs()`; spread the result onto the element that moves. Patterns are `fade-rise` (the
  5.9 fade and rise, 8px) and `fade`; speeds are `fast`, `base` and `slow`, read straight from the
  `--transition-*` tokens. A staggered list settles within the 300ms core ceiling however long it is.
  `MotionProvider` sets the default pattern and speed for a subtree and renders no element.
  Types `MotionApi`, `MotionOptions`, `MotionPattern`, `MotionProps`, `MotionProviderProps` and
  `MotionSpeed` are exported from the package entry.

#### Accessibility

- **Motion is reduced-motion safe in both halves.** Under `prefers-reduced-motion: reduce` the hook
  resolves every pattern to an opacity fade, drops the stagger and reports a zero exit wait, and the
  stylesheet makes the same swap on its own so a first painted frame is safe too; the global kill
  switch then lands the fade instantly. Opacity and transform only, never layout, and an entering
  element is clickable from its first frame.

#### Fixed

- **The library lint gate is green again.** 42 eslint errors in stories, tests and five source
  files had kept `npm run lint` red on `staging`; all are cleared with no behavior change.

## [4.4.1] - not yet published

Prepared on `staging` for the next release, not published. `package.json` stays at 4.4.0 on
purpose: `npm run release:patch` runs `npm version patch`, which is what makes it 4.4.1, so a hand
bump here would release as 4.4.2. Date this heading when it publishes. Both new props are optional,
and every existing caller renders the same markup it did before, which is why the plan calls this a
patch (2026-10 item 277, Session 2b).

#### Accessibility

- **Month grid padding cells are inert.** The cells before the 1st and after the last day of a
  month were childless `Button`s: a screen reader announced each as an unnamed button (axe
  `button-name`) and each took a tab stop. `CalendarView` now renders them as
  `<span class="btn-calendar-tile btn-calendar-tile--padding" aria-hidden="true">`, keeping the
  grid slot and the tile's box. Clicking a padding cell no longer moves to the neighbouring month;
  the navigation row does that. The new `.btn-calendar-tile--padding` rule only resets the cursor.
- **`PageNotFound` forwards `headingLevel`** to `EmptyState`, so a 404 that is the whole page can
  render its heading as the page's one `h1`. Unset keeps the `h3` every caller renders today.
- **`Calendar` takes an optional `headingLevel`** for the month view's heading ("June 2026"), which
  was always an `h1` and made every calendar page carry two. Unset keeps the `h1`; a page with its
  own title passes `2`. The week and day views already print their range as an `h2`. Forwarded
  through `CalendarNavigation` (new optional `CalendarNavProps.headingLevel`) to the `Heading`
  atom's `scale`.

#### Added

- **`CalendarLabels.tileEvents?: (date, count) => string` and `CalendarLabels.tileNoEvents?: string`,**
  the month tile's `title` for a day with events and a day without. The English defaults are the
  strings the tile always showed (`"<date> has <n> events"`, `"no events today"`). `Calendar` hands
  its `labels` to `CalendarView` (new optional `labels` prop), which resolves them and passes each
  tile its `title`.
- **`CalendarTileProps.title?: string`.** A direct `CalendarTile` consumer that passes none keeps
  the English default.
- **`ErrorProps.headingLevel?`,** read by `PageNotFound` only.

## [4.4.0] - 2026-10-15

### Card access for repeating groups (additive, minor)

A consumer can read, fill and append the cards of a repeating group (section cards, buttons, FAQ
items) and hear when a group's card count changes. `Form` renders only the ACTIVE card of a group,
so the other cards exist only in state where the DOM cannot reach them, and a card's fields reuse
names (`title`, `body`) that top level fields also use, so cards are addressed by group name and
card key, never by field name alone. Both new props are optional: a form passing neither renders and
submits exactly what it did before, pinned byte for byte in `formEntries.test.tsx`. No existing prop
changed meaning, nothing new renders, and `EntryNavigator`, the field addon and the submit encoders
are untouched.

#### Added

- **`FormProps.entriesRef?: React.MutableRefObject<FormEntriesHandle | null>`.** While `Form` is
  mounted, `entriesRef.current` is the handle; on unmount it is `null`. Every method reads `Form`'s
  state as it is now, not as it was at mount, and writes through `Form`'s own setters, so two calls
  in one tick build on each other.
  - `readEntries()` returns every declared group by its group name (`sections`, not the toggle
    field `hasSections`), each card as `{ key, values }` in insertion order, the same order the
    submit payload and the entry strip use, with values keyed by field name in the shape the submit
    sends per card.
  - `writeEntries(groupName, [{ key, values }])` sets the named fields of the keyed cards in one
    state update and returns the keys written; unknown keys and field names are skipped. The active
    card's inputs repaint, and the next submit carries every write, hidden cards included.
  - `appendEntries(groupName, [values])` adds one card per item through the same path as the
    group's own add button (same key scheme, field ids, labels and types), its named fields filled,
    stopping at the group's `max`, and returns the new keys. The active card does not change.
  - A group whose toggle is off reads as no cards, takes no writes and takes no appends, matching
    the submit, which leaves it out. Unticking a toggle keeps the old cards in state until it is
    ticked again (which starts a fresh card), so "off" is judged the way the submit judges it.
- **`FormProps.onEntriesChange?: (summary: Record<string, number>) => void`**, cards per group
  name with a group that is off counting 0. Called once after `Form` seeds its entries, then
  whenever a group is turned on or off or a card is added or removed, appends included. Never called
  for a text edit or a `writeEntries`, and reporting never re-renders `Form`.
- **`FormEntriesHandle`**, exported from `nxs-form` and the package root.
- **Tests** in `formEntries.test.tsx` with the real `Form`: the no prop markup and payload pinned
  byte for byte (and the same markup with both props passed), a write to a hidden card and to the
  visible one with the visible card repainting, switching cards and a submit from a button OUTSIDE
  the form carrying both writes and the untouched card, a write to a card that is never shown
  reaching the payload, reads of text typed after mount, two writes in one tick, skipped unknowns,
  groups turned off, appends up to `max` and with no `max` while the active card stays put, the
  summary on seed, toggle on and off, add, remove and append but never on typing or writes, no
  extra render from reporting, and a `null` handle after unmount. An `Entries handle` story joins a
  new `Templates/Form` page.

## [4.3.0] - 2026-10-15

### Five components from the platform client (additive, minor)

nexious-client grew five shapes of its own that any consumer of this library needs: a Move up and
Move down pair for a list reordered one row at a time, a paginated form's progress header, a
clickable card and the grid it sits in, and a bar that names the active item with a way back to
its chooser. Each one lived in the client as a component or a bare class recipe, with its skin in
the client's stylesheets. They are library primitives now, each with its own default skin built
from the token layer, so a consumer gets the look with no stylesheet of its own. Every piece takes
the same class contract: `classNames` holds one optional key per part, and a key that is set
REPLACES that part's default class, so a consumer with its own design system never inherits a
library skin underneath it; `className` APPENDS to the root, as everywhere else in the library.
Every user facing string is a prop. Nothing existing changed meaning.

#### Added

- **`SwapOrderButtons`** (`SwapOrderButtonsProps`, `MoveOffset`), a molecule. Two icon only
  buttons rendered as a fragment, so the pair drops into any row's action container. The ends
  disable themselves (`position <= 0` disables Move up, `position >= count - 1` disables Move
  down), `disabled` holds both, `moveKey` renders `data-move="{moveKey}:{offset}"` only when set,
  and a button that disables while it holds focus hands focus to its live sibling, both when the
  row's node stays put and when a keyed list moves it. The glyphs default to the built in
  `arrowUp` and `arrowDown`; `upIcon` and `downIcon` replace them. The default classes are
  `btn-base btn-secondary btn-md nxs-swap-order-button`, and `classNames.button` replaces the
  whole string.
- **`StepProgress`** (`StepProgressProps`), a molecule. The numbered step list (`aria-current="step"`
  on the current step, the numbers hidden from assistive tech), a native `<progress>` bar named by
  `progressLabel` with `aria-valuetext`, the "Step X of N" line, and a polite live region using the
  library's `.sr-only`. Classes `nxs-step-progress` and its parts; `classNames.root` replaces the
  root's.
- **`CardGrid`** (`CardGridProps`) and **`SelectCard`** (`SelectCardProps`), molecules. The grid is
  a `div` or, with `as="nav"` and `ariaLabel`, a named navigation landmark. The card picks its
  element from its props: `href` with `linkAs` renders the consumer's router link with `to` (the
  library imports no router), `href` alone an anchor, `onClick` a button, and anything else,
  `disabled` included, an inert `div` with `aria-disabled="true"`. Both link branches pass `href`
  through `safeUrl`. `icon` renders in a hidden wrapper, then the title, the subtitle and
  `children` (for a badge). `selected` adds `nxs-select-card-selected`; `ariaLabel` and
  `ariaCurrent` reach every branch.
- **`ActiveSelectionBar`** (`ActiveSelectionBarProps`), a molecule wrapped in `forwardRef`, the ref
  reaching the root. It renders `{label}: <strong>{value}</strong>`, then an actions group holding
  the caller's `actions` before a change button, whose `aria-label` renders only when
  `changeAriaLabel` is set.
- **Five partials**, each built from library tokens and mixins only and forwarded from its folder's
  index: `styles/buttons/_swap-order-buttons.scss` (an icon only square at the control height that
  grows to the 44px tap floor below the mobile breakpoint), `styles/components/_step-progress.scss`,
  `styles/cards/_card-grid.scss`, `styles/cards/_select-card.scss` (hover lift, brand border,
  elevation, focus ring, the selected state and a reduced motion fallback; only a card that goes
  somewhere lifts) and `styles/components/_active-selection-bar.scss`.
- **Stories** `Molecules/SwapOrderButtons`, `Molecules/StepProgress`, `Molecules/CardGrid`,
  `Molecules/SelectCard` and `Molecules/ActiveSelectionBar`, and a `Gate` story beside the empty
  states.
- **Tests.** One suite per new component, with every case of the client's SwapOrderButtons and
  StepProgress suites ported; a jest-axe case for each new component and for EmptyState as a gate,
  in both themes; and the new text on fill pairs in the contrast suite: the step number on its
  brand dot, card text at rest and on the selected fill, and the bar's change text, which takes
  the brand accent on dark because the base indigo measures 2.72:1 on the dark surface.

#### Changed

- **`EmptyState`** gains `as` (`"div" | "section" | "article"`, default `"div"`), `headingLevel`
  (1 to 6, default 3), `classNames` (`root`, `icon`, `heading`, `message`, `action`, `actions`, each
  replacing that part's default class while the existing `className`, `iconClassName` and
  `messageClassName` still append), `media` (rendered unwrapped after the icon and before the
  heading, for a glyph the icon registry does not hold) and `actions` (a row of the caller's own
  controls in `.empty-state-actions`, which replaces the single `actionLabel` button so the two
  never stack). A new `.empty-state-actions` rule centers and wraps that row. Every existing prop
  renders exactly as before: `EmptySection`, `ComingSoon` and `PageNotFound` are pinned byte for
  byte, in their defaults and with every prop they read, by a test that passed before the change
  and passes unchanged after it.

### An optional addon beside a field's label (additive, minor)

A consumer can place one node beside any top level form field's label, for example a per field
toggle or a hint pill. The library attaches no meaning to the node, and a consumer that does not
pass one gets the exact markup it gets today: the no addon case is pinned byte for byte in
`FieldShell.test.tsx`. No existing prop changed meaning, `Label` is untouched, and no icon or
behavior ships with the slot.

#### Added

- **`FieldShellProps.addon?: React.ReactNode`.** When present, the shell renders the label and the
  addon in one row (`div.field-label-row`: the label first, the addon last inside
  `span.field-addon`, pushed to the end of the row). The addon is a SIBLING of the `<label>`, never
  a child, so pressing it does not focus the control and the control's accessible name stays the
  label text. With `hideLabel` the label is still rendered (`sr-only`) and still names the control,
  and the addon still shows. Without `addon` there is no row wrapper at all.
- **`FormFieldProps.addon?: React.ReactNode`**, forwarded by every path to the shell: the ten
  registry renderers that build one and the auth branch in `Field.tsx`, all through one
  `buildFieldShellProps` helper in `fieldRegistry.tsx` (a module level helper shared with
  `Field.tsx`, not a new public export) so the set of shell props cannot drift between renderers.
  The checkbox type renders no shell (`InputCheckbox` owns its own label) and ignores `addon`.
- **`FormProps.fieldAddons?: Record<string, React.ReactNode>`**, keyed by field NAME (the key in
  `initialValues`), never by the generated `fieldId`. `Form` hands each top level field
  `fieldAddons[field.name]`. Entry and multiply group fields ignore it on purpose: a group repeats
  the same names once per slot, so one node per name has no single place to land. `FormField`'s
  entry branch resets `addon` before rendering a slot.
- **Styles** in `_field-shell.scss`, existing tokens only: `.field-label-row` is a flex row, items
  centered, with the shell's `--space-small` gap and a `min-width: 0` floor; `.field-addon` never
  shrinks and takes an auto start margin so it lands at the end whether the label is visible or
  `sr-only`. Compiled into `dist/css/index.css` by the existing `compile:css` step.
- **Tests**: the no addon markup pinned byte for byte in three states, label then addon order, the
  addon outside the label, hidden label keeps the control's name, every registry type plus the auth
  branch and the text fallback render it, the checkbox ignores it, `Form` places it by name on one
  field only and never inside an entry group, and axe with an addon beside a shown and a hidden
  label for every type. A `WithAddon` story joins the Field states matrix.

## [4.2.0] - 2026-09-20

> 4.1.0 was version bumped but never published; npm goes 4.0.1 straight to 4.2.0. The number is
> burned, not missing, so nothing should be released as 4.1.0 later.

### Calendar week and day views (additive, minor)

`<Calendar view="week" timedEvents={...} />` renders a seven column time grid (`view="day"` renders
one): day headers with today marked, an all day row, an hour gutter, event blocks positioned by
local start and end with overlaps packed into equal side by side lanes, a now line in today's
column, and a body that opens scrolled to `scrollToHour` (or to the now line when today is in
range and later). **The month view is unchanged.** Every new prop is optional, `view` defaults to
`"month"`, and no existing exported type changed a field: `PEventDay.startTime` and `endTime` stay
`number`, and the month grid's markup, class names and `Calendar.test.tsx` are byte for byte what
they were.

#### Added

- **Types** in `nxs-calendar`: `CalendarViewMode`, `CalendarEventTone` (a closed set of `brand`,
  `info`, `success`, `warn`, `danger`, `neutral`, each mapped onto an EXISTING token pair),
  `CalendarTimedEvent` (`id`, `title`, `start`, optional `end`, `allDay`, `tone`, `icon`,
  `subtitle`, `isMuted`), `CalendarLabels` (every rendered string, with English defaults), and
  `CalendarTimeGridProps`. All exported from the root.
- **`CalendarProps` gains** `view`, `date` (CONTROLLED focus; `value` only seeds), `onDateChange`
  (fired by the library's own navigation in every view, month included), `hideNavigation`,
  `timedEvents`, `onEventClick`, `weekStartsOn` (0 or 1), `scrollToHour`, `defaultDurationMinutes`,
  `now` (an injectable clock, refreshed once a minute while a time grid is mounted), `locale` (a
  BCP 47 tag for Intl) and `labels`. With `date` present the library reports navigation and does
  not move by itself. In week and day views `onDayClick` fires from a day HEADER with the same
  `CalendarDayProp` shape month emits, so a consumer can drill week into day. A week or day view
  given `events` and no `timedEvents` renders those as all day chips on their LOCAL day, so a month
  consumer that flips the view never sees an empty grid.
- **`CalendarTimeGrid`** (organism, exported from the root and `@nxs-organism`): the grid itself,
  stateless apart from which crowded all day rows are unfolded, so a consumer can mount it under
  its own header. **`WeekNavigation`** (organism): previous / range heading / next for the time
  views, added rather than teaching `CalendarNavigation` to print a range so the month path stayed
  untouched.
- **Pure helpers** under `utils/calendar/`: `weekRange.ts` (`startOfWeek`, `weekDays`, `addDays`,
  `isSameLocalDay`, `localDayKey`, `minutesSinceMidnight`, all on LOCAL getters, all stepping by
  the Date constructor and never by 86 400 000 ms, so the 2026-11-01 daylight saving week is seven
  distinct days), `layoutDay.ts` (the overlap packing: sort by start then longer first, sweep into
  collision groups, first free lane, equal widths per group, a 15 minute floor so a 5 minute event
  stays clickable, midnight clipping with a `continuesNextDay` flag), `formatDate.ts` (every
  visible and spoken date string through Intl in `locale`), `allDayFromPEventDay.ts` and
  `calendarLabels.ts`.
- **`to24Hour` and `toWireTime` are exported from the root.** They are the rules `FieldTime`
  already writes the stored `"3:00 PM"` wire format with; exporting them means no consumer copies
  the regex to read it back.
- **Styles**, in `_calendar.scss`: geometry rides on one custom property, `--calendar-hour-height`
  (48px, on `.calendar-time-grid`, overridable), and the component writes ONLY the four per block
  numbers (`--block-start`, `--block-length`, `--block-column`, `--block-columns`) plus the now
  line's minute as inline custom properties; the stylesheet does the math, so a consumer that
  changes the hour height rescales everything with no JS. Tokens only, logical properties
  throughout (RTL mirrors), the head and gutter sticky on `--z-sticky` and `--z-raised`, a per day
  min width so a narrow container scrolls the body on its inline axis while the page never scrolls
  sideways, and the tone recipe on the status `-bg`, `-border` and `-text` sets plus `--brand-wash`.
  `lint:css` stays at zero.
- **Stories**: `Week`, `Day`, `Overlapping`, `AllDayOverflow`, `EmptyWeek`, `LongTitles`,
  `MondayFirst`, `Localized`, `ControlledWithHeader` (a story local header driving `date` and
  `view` with `hideNavigation`) and `LightAndDark`, all pinned to a fixed `now` so the rendered
  week is the same on every machine. The story header's gotcha list grew the four that matter:
  `timedEvents` is read only by week and day, Dates are local and the consumer converts zones,
  `date` is controlled while `value` only seeds, and `hideNavigation` exists for consumer headers.
- README: a "Week and day views" section with the time zone rule and the controlled header shape.

#### Accessibility

- **No fake ARIA grid.** A real `role="grid"` promises full arrow key cell navigation that a canvas
  of free positioned blocks cannot honor. Instead the view is a `<section>` named by the visible
  range heading (or by the formatted range itself under `hideNavigation`), each day header is a
  `<button>` whose accessible name is the full date with `aria-current="date"` and a visually
  hidden "Today" on today (the disc behind the date number is never the only signal), each day
  column is a `role="group"` labelled by its full date holding a `<ul>` of event `<button>`s in
  start order named "title, 3:00 PM to 5:00 PM" (or "title, All day"), so DOM and reading order
  are chronological and position is CSS only. An empty day says "No events" in visually hidden
  text. The hour gutter, gridlines and the now line are `aria-hidden`.
- The all day row is its own labelled group per day; past two items it shows a "+N more" control
  (`aria-expanded`) that unfolds in place and never drops an item.
- Every control includes the focus-ring mixin, drawn inward inside the scroll viewport so the
  viewport's overflow cannot clip it. Day headers hold the `--tap-target-min` floor; a focused
  block partly scrolled out of view is scrolled into view without `behavior: "smooth"`, so reduced
  motion is respected by construction. The now line has no animation.
- `isMuted` lowers a block to `--text-muted` on `--surface` with a dashed edge, never opacity or
  color alone. Every tone pair is one the contrast suite already asserts in both themes (the
  status text on bg sets, `--text-secondary` and `--text-muted` on `--surface`); the brand tone
  puts `--text` on `--brand-wash`, a 6% tint over the surface that the suite cannot compute
  (`color-mix`) and that sits within a hair of the already asserted `--text` on `--surface`.
- The axe sweep gains week view with overlapping and folded all day events, the same row
  unfolded, day view under a consumer header, and week view inside a `dir="rtl"` wrapper.

#### Tests

- Suites go **25 to 28, tests 364 to 425.** `weekRange.test.ts` (local keys against the UTC trap,
  the daylight saving week, year rollover, Monday first), `layoutDay.test.ts` (no overlap, two,
  three with one falling back into lane 0, four simultaneous, midnight crossing, missing end, end
  before start, the 15 minute floor, the previous day's run-in ignored) and
  `CalendarTimeGrid.test.tsx` (7 and 1 groups, local date placement, the four inline numbers and
  nothing else, `onEventClick` with the original object, `onDayClick` with the `calendarValues`
  shape, `aria-current` on an injected today, the fold and unfold, consumer labels, and through
  the template: month untouched, range headings across a month and a year, Monday first, `es`
  day names, `onDateChange` by 7 and by 1 and from the month view, controlled `date`,
  `hideNavigation`, the `events` fallback, and the once a minute clock under fake timers).

### Form announces a failed submit (no API break)

#### Fixed

- **`Form`'s `responseError` paragraph is a live region and takes focus.** It rendered as a bare
  `<p className="error-message">`, so a screen reader user who submitted a wrong password heard
  nothing and a keyboard user stayed parked on the button. It now carries `role="alert"` and
  `tabIndex={-1}`, and focus moves to it when `responseError` changes to a value (keyed on the
  text, so a re-render while the user is correcting a field does not steal the caret). No prop
  changed and the classname is untouched, so consumers on 4.0.1 need no migration. In the
  Company Uno client this one element is every form on the platform (AccountForm, AppForm,
  CalendarForm, MediaForm, StoreForm twice, TaskboardForm). Pinned by
  `formResponseError.test.tsx`, including the axe sweep in the error state.

### UI rework Phase 5: verify and document (no API break)

The pass that proves the previous four. Tests go **232 across 20 suites to 361 across 24**, and
the point of the new coverage is that it catches what a build, a type check and a lint all miss.

#### Added

- **`./@nxs-template` finally resolves.** The exports map has pointed at
  `dist/esm/components/template/index.js` since it was written, and **that barrel never existed**,
  unlike atoms, molecules and organism. Any consumer following the exports map to that subpath got
  a module-not-found. It now exports exactly the ten names `main.ts` already exports, so this adds
  no public API and only delivers what package.json was already promising. Found by checking that
  every declared entry resolves, not by `npm pack` itself, which happily packs a working tree with
  a broken exports map.
- **Executable contrast assertions** (`__tests__/a11y/contrast.test.ts`, 44 cases). It reads the
  declarations out of `vars/_tokens.scss` and `vars/_control.scss` at runtime, follows `var()`
  indirection, models dark as light-plus-overrides so it matches the real cascade, and implements
  WCAG relative luminance inline rather than adding a dependency. **Nothing is hardcoded**, so
  moving a token either keeps this green or fails it here. Seven cases pin the math against
  published reference values before any of it is trusted about tokens.
- **A reduced-motion suite and a resilience suite** (long strings, RTL, zero-one-many), plus a
  states story for the resilience axes.
- **The README's full token table and the `theme`-to-`variant` migration map.**

#### Accessibility

- **Dark `--text-muted` failed AA and the token's own comment said otherwise.** `#64748b` measures
  **3.59:1 on `--surface` and 3.96:1 on `--bg`**; the comment claimed AA by citing a light-mode
  number. It is not rescued by the large-text exemption either: `.text-mute` sets no font-size at
  all, and the post byline pins it at 14px. Raised to `#7c8ba1` (4.93 and 5.44), still a visible
  step below `--text-secondary` so the two tokens keep meaning different things. **This diverges
  from nexious-client**, which declares the same failing value and wins by source order, so
  production is unchanged until the client moves.
- **A `type: "number"` field stayed editable while its form was disabled.** `FieldQuantity`
  destructured its props without `isDisabled`. The prop was declared on the type, passed by
  `fieldRegistry` and consumed by `InputQuantity`: the chain broke at exactly one missing forward,
  which is why it type-checked and looked correct on screen.
- **The theme-menu chevron reported the wrong state under reduced motion.** The global kill
  switch's `*:hover { transform: none !important }` outranks a normal declaration at any
  specificity, so merely pointing at an open menu snapped the chevron back to its closed rotation,
  lying about state to the audience that asked for less motion.
- **`.bubble` looped with no reduced-motion guard**, the only unguarded loop in the bundle. The
  kill switch clamps to a single 1ms pass rather than removing the animation, so it produced a
  50px jump-and-snap inside one frame, worse than the drift it replaced.
- The axe sweep goes **45 cases to 91**, adding Skeleton, both Loading modes, EmptyState and the
  three components rendering through it, the table markup, the post card, and the states the suite
  skipped: disabled, zero-entry and hidden-label.

#### Fixed

- **Three flex rows had no shrink floor**, so a long user-supplied string set the row's own minimum
  and blew it out. `.post-card-author` (nowrap, no ellipsis, pushed the date out of the card),
  `.post-card-handle`, and `.nav-tab-bar .nav-item`, whose minimum was the **sum of its labels**,
  so a localized set pushes a sticky full-width bar into horizontal page scroll. Plus
  `.container-row > *`, which promised equal columns with `flex: 1` and no `min-width: 0`.
- **`.theme-menu-list` opened off screen in RTL.** It was pinned to `right: 0`, so a 12rem popover
  opened away from its trigger when the header flowed the other way. Now `inset-inline-end`, a
  literal no-op in LTR.
- The README taught two things 4.0.0 had already deleted: a wrapper example still typing `theme`,
  and a theming example recommending an off-scale `--radius-medium: 10px`.

#### A note on what the dark-mode tests do and do not prove

jsdom applies no stylesheet, so axe's color-contrast rule cannot run there and wrapping a render in
`.dark-mode` proves nothing about color. Those cases assert **markup and naming parity** between
the two renders and say so in a comment. Contrast is the token suite's job, against real values.

### UI rework Phase 4: the fan-out (no API break)

Phases 1 to 3 built a token foundation and rebuilt the Form family on it. Phase 4 applies it to
everything else: cards, navigation, tables, containers, overlays, loading and empty states, and
the custom / assets / buttons / reset tail. **No public prop changed and no class was renamed or
deleted**, so a consumer already on 4.0.0 needs no migration for any of this.

#### The part that matters most is not the linter

`lint:css` went from 244 warnings to zero and the gate flipped from `warning` to `error`, but that
is the receipt, not the work. The work is that the library's surfaces were painted from **compiled
SCSS color literals with no dark counterpart**: `$light-secondary`, `$light-mode`, `$dark-mode`,
`$faded`, `$dim`, `$muted` and the rest. Because those paint CLASS selectors, and a class selector
beats an inherited color, **a consumer could not recover from them on its own page** (this is the
same defect that put nexious-client's dark tables at 2.3:1). Each is now the token that names its
role, so those surfaces theme for the first time.

#### Added

- **`Skeleton`**, a loading placeholder with `row`, `block`, `text` and `page` shapes and a `count`.
  It reserves the height the real content will take, which is the whole reason to prefer it over a
  spinner: a spinner occupies no space, so the page jumps when the data lands. One `role="status"`
  for the region with every bar `aria-hidden`, so a screen reader says "loading" once instead of
  reading N empty boxes. Carries its own `prefers-reduced-motion` guard because the global kill
  switch shortens animations to 1ms rather than removing them, which would strobe.
- **`EmptyState`**, the one layout behind `EmptySection`, `ComingSoon` and `PageNotFound`: glyph,
  headline, one sentence, next action. Every slot is optional and nothing renders by default, so
  none of the three sprouted content its consumers did not ask for.
- **`.panel` / `.panel-danger` / `.section`**, so `.container` can stop being a catch-all. See
  Changed for what `.container` gives up.
- **Table density and numerics**: `.table-dense` (44px rows against the default 52px, both above
  the WCAG 2.5.5 floor by construction), a sticky overline header, `.cell-numeric` for
  `tabular-nums` and right alignment, and a `.table-scroll` wrapper so a wide table scrolls itself
  instead of widening its grid column.
- **Tokens**: `--skeleton-bg`, `--skeleton-shimmer`, `--skeleton-duration`, `--row-height`,
  `--row-height-dense`. Keyframes `shimmer` and `dialogIn`.

#### Changed

- **The hover lift is now reserved for cards that navigate.** `.app-card`, `.preview-card`,
  `.merch-card` and `.post-card` keep `translateY(-2px)`; containers get no hover and rows get a
  `--hover-bg` tint instead. Design language 5.7, and it is most of why a dashboard reads as busy.
- **Border XOR shadow at rest.** No surface stacks both any more.
- **`.container` keeps its name and loses its opinions**: it is spacing and width only, with no
  fill, border or shadow. It is a published class the consumers select on, so retiring it by
  DELETING it was never available; the named intents moved to `.panel` and `.section` beside it.
- **One navigation grammar.** Active, hover and focus are each defined once (`nav-item` /
  `nav-active` mixins) and the top bar, rail and mobile tab bar reference them, rather than the
  three hand-rolled treatments they carried.
- **Dialogs sit at `--elevation-3`** with the 5.9 enter motion (300ms scrim fade, 200ms panel
  scale from 0.98), and every layered surface now reads the `--z-*` scale instead of an improvised
  literal (50, 99, 999, 9999 were all in the tree).
- Radii step concentrically now: dialog 16, card 12, row 8, chip 4. Several cards moved up a step
  and `.post-card` moved down from the modal step.
- `Loading` gained an opt-in `skeleton` prop. **The spinner is still the default**, deliberately:
  it is rendered on dozens of client surfaces, and switching the default would repaint all of them
  as a side effect of a CSS refactor. Making skeleton the default is a Phase 5 owner decision.

#### Accessibility

- The calendar tile's mobile floor was **40px, under the WCAG 2.5.5 minimum**, in the densest grid
  of tap targets in the product. It now reads `--tap-target-min`.
- The calendar's event-count pip rendered the brand indigo on amber at about **3.4:1**. It now uses
  the `--pending-accent-color` / `--status-on-pending` pair, chosen together, at about 5.5:1.
- Nav items, cards that click, table scroll regions and search inputs all take the shared focus
  ring. Adoption goes from **17 `focus-ring` sites to 58** across the stylesheets, and the
  hand-rolled `outline: 2px solid $dark-mode` treatments (which could not flip on dark, because a
  compiled literal has no theme) are gone with them.

#### Fixed

- The shimmer keyframe swept **right to left**. A percentage `background-position` on an oversized
  image inverts direction, so the intuitive `-100%` to `100%` runs backwards; it counts down now,
  and the keyframe header explains why so the next reader does not "fix" it back.
- `ErrorMessage`'s header comment claimed the dev panel is styled as a terminal _because_ a
  red-bordered card could be mistaken for real UI. Phase 4 made it a red-bordered card, so the
  comment was rewritten rather than left to mislead.

#### Deliberately NOT done

- **`devices()` to `respond-from()` ships as its own commit**, because it INVERTS each breakpoint
  rather than renaming it and a regression there is invisible until someone resizes a browser.
  Keeping it separate keeps it revertible on its own.
- The CTA orange (`$cta-color`, `$action-color-alt`, `$error`) is untouched across buttons, post
  reactions and the calendar's today/selected tiles. None is on the banned list, but all are fixed
  hues with no token naming their role. Picking a home for them is a design decision.
- Form labels still are not the 12px uppercase overline. Same reason as in Phase 3: it is a visible
  change to every form in the product and belongs in an owner-reviewed pass.

### UI rework Phase 3: `theme` becomes `className`, plus a variant enum (BREAKING, 4.0.0)

**`theme` is removed from every component. There is no shim.** With one owner-controlled consumer
a shim protects nobody, and its cost is permanent: a dual resolution path, dev-warning machinery,
"which one wins" tests, and a second migration later that never happens.

#### Migration

| Before                          | After                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------ |
| `theme="cu-btn cu-btn-primary"` | `className="cu-btn cu-btn-primary"`                                            |
| `theme="entry-rail-thumb"`      | `className="entry-rail-thumb"`                                                 |
| `<Button />` (no theme)         | `<Button className="btn-main" />`, or `variant="secondary"` for the new system |
| n/a                             | `variant="primary" size="large"`                                               |

**The rename is the whole breaking change, and TypeScript finds every site.** Removing `theme`
from the props types means a missed call site fails the build loudly instead of silently dropping
a class. In `companyuno-client/nexious-client` that was 333 attributes across 125 files.

#### Why a rename and not a variant migration

Measured across both repos before touching anything: **roughly 85 percent of `theme` call sites
passed a layout hook** (`entry-rail-thumb`, `select-icon`, `user-chip-compact`) **or the consuming
app's own design-system classes** (`cu-btn cu-btn-primary`, at 270 sites), and only about a dozen
passed anything that was genuinely a variant. `theme` was `className` with a misleading name, with
an untypeable variant selector welded onto it. 4.0.0 splits the two jobs.

#### Added

- **`variant` and `size`** on `Button` and `IconButton`, typed as `Variant`
  (`primary | secondary | tertiary | danger | ghost`) and `Size` (`small | medium | large`,
  mapping onto the three control heights). `Density` is declared for the Phase 4 table work.
- `Variant`, `Size`, `Density`, `VARIANT_CLASS`, `SIZE_CLASS` and `buildControlClass` exported
  from the package root, so a consumer can target the same class hooks from its own CSS.
- **`.btn-base` plus five variants and three sizes**, all from the control tokens, so a button is
  the same height as the input beside it by construction. `.nxs-button-group` is the library half
  of the width handshake the client already shipped as `cu-button-group`.

#### Changed

- **No implicit base class.** A `Button` with no `variant` renders exactly its `className` and
  nothing else. That is deliberate and it is what makes this migration pixel-neutral: `theme`
  REPLACED the base class, so a call site that moves from `theme="X"` to `className="X"` renders
  an identical string. A default variant would have appended a library class underneath the 270
  app-owned ones and started a specificity fight at every one of them. A `Button` with neither
  variant nor className now renders **no class attribute at all**.
- **`.btn-main` loses `width: 100%; max-width: 450px`.** Those two declarations were the
  `!important` war. Width belongs to the container. `.btn-main` itself is kept as LEGACY so the
  call sites migrated verbatim render as before; it is not a second system to build on.
- `.btn-danger` was declared twice, in `_button-variants.scss` and `_secondary-button.scss`, with
  different rules, and which won depended on forward order. The duplicate is deleted.
- `.btn-main`'s hand-written focus outline becomes the shared focus ring, so it flips correctly
  on dark. That was the last of the four focus treatments the library carried.
- `Heading` keeps its implicit `heading` base class and appends `className`. The difference from
  Button is deliberate: `heading` is the element's own typography, not a variant a caller picks
  between, so appending is right there and replacing is right on a button.

#### Accessibility

- The 44px touch floor applies to every button variant and size at mobile width.

#### Verification

Library: `npx tsc --noEmit` clean, `npm test` **219 passed / 19 suites**, `npm run lint` **0 new
errors** (32 pre-existing remain), `sass` clean.

Client, verified against a locally built copy of this version rather than against the published
one: `npx tsc --noEmit` **clean**, `npm run test` **1129 passed / 84 files**, `npm run lint`
**0 errors**.

> **⚠️ Publishing 4.0.0 auto-lands it, major or not.** `companyuno-client/nexious-client`'s postinstall runs
> `npm i nexious-library@latest`, and `@latest` ignores the `^3.3.10` range, so the next
> `npm install` in the client picks this up whether or not the range allows it. A major buys no
> protection here. Publish `4.0.0-rc.0` under a `next` dist-tag first: `@latest` will not pick up
> a prerelease on another tag, so the install can be tested without arming the auto-upgrade.

### UI rework Phase 2: the Form family rebuilt on the foundation

Phase 2 of `companyuno-growth/product-planning/TODO-PLANS/nexious-library-ui-rework-master-plan-2026-08-09.md`. Every form control
now renders through one field shell at one control height with one focus ring, the numbered entry
strip is gone, and the four time and date types speak one grammar.

**Nothing was removed from a public entry point.** `EntryThumbnailRail`, `FieldDateDay`,
`FieldDateWeek` and `FieldDateTime` are deleted, and all four were private: none appeared in
`main.ts` or in the `@nxs-molecules` barrel. Verified by grep before deleting, which is why there
are no back-compat wrappers. `EntryThumbnailRailProps` survives as a deprecated type alias.

#### Added

- **`FieldShell`**, the one field layout: label, control, optional help, error. Exported from
  `@nxs-molecules` with `FieldShellProps`.
- **`EntryNavigator`**, the one entry switcher, replacing both the thumbnail rail and the numbered
  strip. Tile content resolves in order: a thumbnail, then a label derived from the slot's own
  first text value, then a `getTileLabel` override, then the index. `orientation` picks the
  vertical rail or the horizontal strip.
- **`FieldTime`**, built on the native `<input type="time">`, and **`FieldDay`**, serving both
  `date-day` and `date-week`.
- **`fieldRegistry`**, a `Record<type, renderer>` map replacing the thirteen branch nested ternary
  in `Field.tsx`. Adding a field type is now one entry. The `auth.includes(name)` case stays a
  pre-check ahead of the map, because it dispatches on the field NAME rather than its type.
- **`utils/form/time`** (`to24Hour`, `toWireTime`), the conversion at the FieldTime boundary.
- `SelectProp.inShell`, set when a shell above the control owns the label and the error node.
- `styles/form/_field-shell.scss`, and `_entry-gallery.scss` renamed to `_entry-navigator.scss`.
- Storybook: `Foundation/States/Field` (10 types x 6 states, light and dark on one page),
  `Foundation/States/EntryNavigator`, `Foundation/Control Alignment` (the uniformity acceptance
  test, controls on 4px rules) and `Foundation/Design Language` (the rules, each citing its spec
  section). Story layout CSS lives outside `src/stylesheets` so it is never compiled into
  `dist/css`.
- 95 new tests across `FieldShell`, `EntryNavigator`, `FieldDate` and `FieldTime`, plus axe
  coverage of every field type in an error state, with the label shown and hidden, and again
  inside a `.dark-mode` subtree.

#### Fixed

- **`FieldDate` no longer emits `onChange(today)` on mount.** An OPTIONAL date field could never
  be left blank, because merely rendering the form filled it in. This is why the Press page kind
  stores `publishedOn` as a plain string and why `type: "date"` never entered the page kind
  vocabulary. `defaultToToday` (default **false**) opts back in.
- **`FieldDate` and `FieldDateTime` no longer `throw` on the render path.** The library ships no
  error boundary, so a throw white-screened the consumer's entire subtree. Both now log and bail,
  matching `Form.tsx` and `FormField.tsx`.
- **The meridiem is no longer flipped by string surgery.** The old control did
  `value.split("AM").join("")`, so any value carrying those letters elsewhere was silently
  corrupted. The native input removes the problem, and the parser is anchored to the end of the
  string so nothing in the middle can reach it.
- **`.select` no longer renders the same outline on hover and on focus.** A keyboard user could
  not distinguish focus from a passing mouse. Hover is now a border shift plus the hover tint;
  focus is the shared ring.

#### Accessibility

- **`aria-describedby` can no longer dangle.** Seven of the nine field types rendered the error
  node inside the Label, so hiding the label deleted the node the description pointed at and a
  screen reader announced "invalid" with no reason. The shell owns the node and renders it
  whenever there is an error, label or not.
- **`hideLabels` now hides the label visually instead of deleting it.** A visually hidden
  `<label htmlFor>` plus the control's `id={name}` names every field type, including the time
  input, the date trigger and the quantity input that had no accessible name at all, and it
  announces the human label rather than the raw field name.
- `.entry-rail-tile` gains a real focus ring. Its only focus signal was an opacity change, which
  is effectively invisible; the opacity change stays as a secondary signal.
- Entry tiles and form step controls reach the 44px touch floor.
- `InputQuantity` gains `aria-invalid` / `aria-describedby`; it was the one text-entry control in
  the library with no aria wiring.
- `.form-step-name` loses `white-space: nowrap`, which clipped a localized step name.

#### Changed

- **Empty entry slots are no longer pre-rendered as disabled boxes.** The numbered strip rendered
  `entry.max` buttons up front, so a max of ten showed eight dead boxes before the user had done
  anything. Only real slots render; remaining capacity is the "X of MAX" count line.
- **Control geometry moves to the tokens.** An input had 8px/16px padding and a select 8px/8px, so
  their text started eight pixels apart and the two resolved to different heights from the same
  font. Both now read `--control-height` and `--control-padding-*`. This one IS visible in
  `companyuno-client/nexious-client`: the client restyles these elements but sets no padding or height, so the
  library really is the source of control geometry in production.
- `_form-navigation.scss` rebuilt on tokens. The progress connector used the orange CTA color
  while the completed state used green, so a progress bar changed hue family halfway along its own
  run; it is one family now, brand for in progress and green only for done.
- `date-week` renders as a Select rather than a DataList. `DataList` is unchanged and remains the
  right control for a genuinely open set.

#### Verification

`npx tsc --noEmit` clean, `npm test` **217 passed / 19 suites** (from 122 / 15), `npm run lint`
**0 errors in Phase 2 files** (32 pre-existing errors remain in files this phase did not touch),
`npm run lint:css` **247 warnings, 0 errors** (down from the 266 baseline). Compiled CSS 86,432
bytes before Phase 1 to 93,555 after Phase 2, **+8.2% cumulative**, inside the 10% ceiling.

**Verified by rasterizing the Storybook stories in a real browser, not by reading the CSS**, and
that is how the last three defects in this phase were found. All three read as correct markup:

1. **Controls were 36 / 37 / 38px, not uniform**, under a shared `min-height`. Identical padding
   is necessary but not sufficient: a select carries a 1px border the reset strips from an input,
   and a time input's internal segment rendering is intrinsically taller than a text input's line
   box, so each control's own content was still deciding its height. Single-line controls now take
   a hard `height` plus a pinned `line-height`; a textarea keeps a floor because it is sized to
   its content. Re-measured: every control **exactly 36px, at the same top edge, in both themes**.
2. **A text input and a textarea rendered WHITE in dark mode.** The reset strips an input's border
   and background and nothing put one back, so they fell through to the browser default while the
   select and date trigger (which do set a background) rendered dark. `companyuno-client/nexious-client` masks this
   by setting the same tokens itself, which is exactly why it survived: the only place it showed
   is standalone, and standalone is this rework's review surface.
3. **Error text failed AA in dark mode at 3.77:1.** `.required` carries the danger ACCENT color,
   which has no dark counterpart. `.field-error` now uses `--danger-text`, half of the Phase 1
   status pair. Re-measured: **6.19:1 light, 9.92:1 dark**.

> **Q3 is answered by the code, not by a decision.** The plan asks whether to keep, gate or retire
> the 600px `.form-field-container` scroll region. It is already opt-in behind `Form`'s `formScroll`
> prop, `.no-scroll` correctly wins the cascade when the prop is off, and `companyuno-client/nexious-client` never
> passes it. There is nothing live to retire, so nothing was changed.

### UI rework Phase 1: token and primitive foundation

Phase 1 of `companyuno-growth/product-planning/TODO-PLANS/nexious-library-ui-rework-master-plan-2026-08-09.md`, executed under
FUTURE_PLANS items 50 (lanes 2, 3, 7, 9) and 51. **Token values and new tokens only. No `.tsx`
file was touched, and no component rule changed except the one noted under Changed.**

Why the values moved: this library and `companyuno-client/nexious-client` share token NAMES but disagreed on
VALUES for `--space-large`, `--text-large` and the radius scale. Because the client imports
`nexious-library/@index.css` before its own `vars.css`, a shared name with a different value
means the client silently changes what a library token MEANS, not just how it looks. Those
three collisions are now resolved in the library's favour of the design language.

#### Added

- **Type scale**: `--text-extra-small` (12px), `--text-base` (16px), `--text-extra-large` (20px),
  `--text-2x-large` (24px), `--text-3x-large` (30px), plus `--line-height-tight`,
  `--line-height-base`, `--tracking-overline`, and `--font-normal` / `--font-medium` /
  `--font-semibold` / `--font-bold`.
- **Spacing**: `--space-extra-large` (2rem), `--space-section` (3rem), `--space-page` (4rem).
- **Radius**: `--radius-large` (12px), which was simply missing, so cards and panels had no
  radius to reach for and drifted to raw `10px` literals instead.
- **Motion**: `--transition-base` (200ms) and `--transition-slow` (300ms) beside the existing
  `--transition-fast`.
- **Surfaces**: `--bg`, `--card-bg`, `--input-bg`, `--input-border`, `--text-muted`,
  `--hover-bg`, `--scrim`, `--brand-wash`, and the brand shades `--main-brand-hover-color` and
  `--main-brand-color-accent`. `--brand-wash` is derived with `color-mix()` from the brand token
  rather than pinned as an rgba literal, so it tracks a consumer's brand override instead of
  desyncing from it.
- **Status surfaces**: `--success-bg` / `-border` / `-text`, and the same triple for `--warn-*`,
  `--danger-*` and `--info-*`, in both themes. The library previously had status ACCENTS with no
  paired background, which is why every status surface had to invent its own fill.
- **Elevation aliases** `--elevation-1` / `-2` / `-3` naming the ladder by role.
- **Neutral ramp** `--slate-900` / `-700` / `-600` / `-500` / `-300` / `-200` / `-50`. Nothing
  reads these yet; they exist so item 50 lane 2 has a scale to migrate the ad-hoc `$faded` /
  `$dim` / `$muted` literals onto.
- **Stacking scale**: `--z-base`, `--z-raised`, `--z-sticky`, `--z-dropdown`, `--z-overlay`,
  `--z-toast`, `--z-command`.
- **`vars/_control.scss`**, a new file holding the geometry that makes controls line up:
  `--control-height-small` / `--control-height` / `--control-height-large` (28 / 36 / 44px),
  `--control-padding-{x,y}` per size, `--control-radius-input` and `--control-radius-button`,
  `--focus-ring-width` / `-offset` / `-color` plus a `--focus-ring` shorthand, and
  `--tap-target-min`. Nothing includes these yet; Phase 2 rebuilds the Form family on them.
- **Three mixins** in `vars/mixin/_index.scss`: `focus-ring` (the library's one focus treatment,
  `:focus-visible` plus outline, promoted from the only correct existing implementation),
  `respond-from($breakpoint)` (the mobile-first min-width complement to `devices()`, added
  beside it rather than replacing it so partials can migrate one at a time), and
  `reduced-motion` (wraps content in the reduced-motion query so the media feature name is
  written in exactly one place; it has been misspelled here before).
- **`.stylelintrc.json` and a `lint:css` script**, mirroring `companyuno-client/nexious-client`'s config, at
  **warning** severity. Baseline recorded 2026-08-09: **266 warnings, 0 errors** (244
  `declaration-property-value-allowed-list`, 22 `color-no-hex`). Phase 4 drives that to zero and
  flips the severity to error. `stylelint` and `postcss-scss` added as devDependencies.

#### Changed

- **`--space-large` 2rem to 1.5rem (32px to 24px)** and **`--text-large` 1.25rem to 1.125rem
  (20px to 18px)**, matching the design language. Neither is renamed, because renaming would
  break a consumer reading it. `companyuno-client/nexious-client` already overrides both to the new values, so
  **production rendering is unchanged**; only the standalone and Storybook cases move.
- Radius scale corrected from the off-scale **5 / 7 / 15px to 4 / 8 / 16px**. The concentric
  nesting rule (a 12px card holds 8px rows holds 4px chips) does not work on an off-scale set.
  The client already overrides all three, so production is unchanged.
- Shadows and the dark navy ramp (`--surface`, `--card-bg`, `--border`, `--text`,
  `--text-secondary`) pinned to the client's values. Standalone dark previously used its own
  slate-blue set, which meant a Storybook dark review showed a palette the product never ships,
  and Storybook is the review surface for the rest of this rework. The client overrides every
  one of these, so production is unchanged.
- `--text-success-color` is now an alias for `--success-text` so the two cannot disagree. It has
  no readers inside this library and none in `companyuno-client/nexious-client`.
- **`--main-brand-color` default moves from `#484b6a` to the design language's indigo `#4f46e5`**
  (owner decision on plan Q1). `companyuno-client/nexious-client` overrides this token, so production is unchanged;
  what moves is the standalone and Storybook rendering, which is the point, since Storybook is
  the review surface for the rest of the rework.
- **`.countdown-timer` font size moves from `--text-large` to `--text-extra-large`.** This is the
  one component declaration that changes, and the one place a consumer will see a difference. It
  is the visual anchor of the banner and wanted the 20px step; under the client it had already
  been silently shrunk to 18px by the client's `--text-large` override, which is precisely the
  collision this phase removes.
- `.btn-lg` keeps `var(--space-large)` and `var(--text-large)`. Its declarations are textually
  unchanged but its resolved standalone values move from 32px/20px to 24px/18px. That was a
  per-site decision, not an oversight: 24px horizontal padding and an 18px label are correct for
  a large button, and it is what the client has always rendered. The class has zero call sites in
  `companyuno-client/nexious-client`.

#### Accessibility

- The reduced-motion guard in `vars/reset/_index.scss` now also drops `transform` on `:hover`,
  `:focus`, `:focus-visible` and `:active`. Zeroing the transition duration stopped a hover lift
  from ANIMATING but not from HAPPENING, so a motion-sensitive user still got an instant
  positional jump. Scoped to the interaction pseudo-classes rather than `*` because plenty of
  transforms are layout, not motion.
- `--focus-ring-color` flips to the lighter brand accent in dark mode. The base brand fails
  contrast against a dark navy surface, and the per-component inlined outlines it replaces could
  never have flipped.

#### Verification

Compiled CSS diffed before and after (`sass src/stylesheets/index.scss`, expanded). Every changed
declaration is a token definition, plus the two rules named above and nothing else. Size 86,432
to 89,362 bytes, **+3.4%**, inside the 10% ceiling. `npm test` green, 122 tests across 15 suites.
The three new mixins were each compiled through a throwaway call site rather than assumed to
work, since an uninvoked Sass mixin body is parsed but never evaluated: `respond-from(tablet)`
emits `min-width: 770.02px`, `respond-from(mini)` emits `375.02px`.

> Note for anyone repeating that diff: `styles/theme/_bubbly.scss` calls `math.random()`, so
> `dist/css/index.css` is **not reproducible between builds** and a raw diff shows ~200 spurious
> changed declarations under `.bubble:nth-child(n)`. Filter that block out before reading a CSS
> diff, and see TECH_DEBT for the underlying issue.

## [3.3.9] - 2026-07-24

> **Should have been a MINOR bump** (it adds public API: `setDevMode`, `getDevMode`, root
> `ErrorMessage` / `ErrorMessages` exports, and an `isDev` prop on ~13 components). It shipped
> as a patch. The runtime surface is purely additive, nothing was removed.
>
> **One narrow type break.** `isAProp` is gone from `ErrorMessageProp` and `ErrorProp`. Because
> TypeScript only excess-property-checks OBJECT LITERALS, this breaks exactly one authoring
> pattern, an inline literal in the `errors` prop:
>
> ```diff
>   <ErrorMessages
>     component="Header"
> -   errors={[{ prop: "menu", code: "missingProps", name: "menu", isAProp: true }]}
> +   errors={[{ prop: "menu", code: "missingProps", name: "menu" }]}
>   />
> ```
>
> The same data through an intermediate variable compiles unchanged (verified against the
> published 3.3.9 types), and `ErrorMessageProp` is not exported from any entry point, so the
> inline literal above is the only way to reach it. Nothing read the flag, so deleting the key
> changes no rendered output. `component` is what names a component in the headline now.
>
> `useRequiredProps(props, isAProp)` also lost its second argument. The hook is not exported
> from any entry point, so only forks are affected.

### Added

- **Dev-mode error panels that teach the component instead of describing the failure.** Calling a
  component wrong now renders a terminal-styled panel naming the component and the prop, with a
  `received` / `expected` pair leading (always visible, collapsed or not) and a collapsible detail
  carrying how the component works, any other required props, a copy-pasteable working call with
  its import, the mistakes that usually cause that error, and a link to that component's own
  `/docs/<slug>` page as the last line. The terminal styling is deliberate: a build-time
  diagnostic should never be mistakable for real UI, and it lets the panel and the `console.warn`
  render from one report with the same leading lines so the two cannot drift. Component
  descriptions live in `utils/data/componentSpecs.ts`; a component with no spec still gets a
  headline, the received value, and a docs-home link
- When several panels render at once, the first on the page expands and the rest collapse to their
  headline plus the received/expected pair, so five broken components give five readable diagnoses
  rather than five walls of prose. Election is by render order, resolved in a layout effect before
  paint, so panels only ever open, never collapse out from under a reader mid-sentence
- `setDevMode(value?: boolean)` and `getDevMode()` (root entry) plus an `isDev?: boolean` prop on
  every component that can render a panel (`Hero`, `Icon`, `IconButton`, `NavButton`, `Navigation`,
  `UserCard`, `HeaderContent`, `CalendarEvents`, `Form`, `PaginateForm`, `Header`, `ErrorMessage`,
  `ErrorMessages`). Visibility resolves prop → `setDevMode()` → `process.env.NODE_ENV`. Call
  `setDevMode(import.meta.env.DEV)` once at boot: a bare Vite app does not reliably replace
  `process.env.NODE_ENV` inside pre-bundled library code, so the env probe alone could hide the
  panels in development or show them in production, both silently
- `ErrorMessage` and `ErrorMessages` are now exported from the root entry, alongside the
  `ErrorProp`, `ErrorCodes`, `ComponentSpec`, and `SpecProp` types

### Fixed

- `IconButton` rendered a bare `<p>Double check icon prop</p>` when `icon` was absent, bypassing
  the dev-mode gate entirely, so that string could reach production users. Both of its guard
  clauses now route through the gated panel
- `ErrorMessages` overwrote every error's `code` with `missingProps` (discarding a real code such
  as `iconNotFound`) and passed the error record itself as the received value, so the panel
  reported its own bookkeeping instead of the prop
- `useRequiredProps` ran its check once on mount (`[]` deps), so a corrected prop kept showing the
  stale error after a hot reload and the fix looked like it had not worked. It now re-derives when
  the set of missing props actually changes
- The dev panel no longer prints the PROP name inside angle brackets as though it were a component
  (`<hero> is missing a required prop`); it names the real component

### Removed

- **`isAProp` on `ErrorMessageProp` and `ErrorProp`, and the second `isAProp` argument to
  `useRequiredProps`.** The flag used to choose between rendering `<Component> prop "x"` and a bare
  `<x>`. The rebuild above replaced that guess with an explicit `component` field that every call
  site passes, so nothing read the flag any more while `useRequiredProps` kept writing it and the
  type kept demanding it. It is removed in the same release that made it dead rather than left to
  rot, because a required field that changes no output is a field every caller has to think about
  for no reason

### Migration notes

- Building an `errors` array by hand for `<ErrorMessages>`, or an `error` object for
  `<ErrorMessage>`? Delete the `isAProp` key. Passing it inline now fails the TypeScript
  excess-property check (`TS2353`). An array built as a separate variable first is unaffected and
  keeps compiling, so a silent leftover is possible; grep for `isAProp` to be sure
- Calling `useRequiredProps(props, true)`? Drop the second argument, it no longer exists
- To get the framing the flag used to imply, pass `component` on the error (or on
  `<ErrorMessages component="...">`), which is what actually drives the headline and the docs link
  now

- Published `dist` no longer ships dangling sourcemap references. The tarball excludes `*.map`
  to stay lean, but the emitted JS/CSS still carried `//# sourceMappingURL` / `/*# sourceMappingURL */`
  comments pointing at the excluded maps, so consumers (e.g. Vite) logged "Failed to load source
  map" for `index.css.map`. Sourcemap generation is now off for the build (`sourceMap` and
  `declarationMap` off, `sass --no-source-map`), so no references are emitted. (Introduced in 3.3.2.)

## [3.3.2] - 2026-06-30

> Shipped as a patch (the intended minor bump was run as `release:patch`); 3.3.1 was tagged
> but its publish failed, so 3.3.2 is the first npm release carrying this work. Despite the
> patch number it adds public API (DialogOverlay, new exports); future feature batches should
> bump the minor.

### Added

- `DialogOverlay` (`@nxs-template`, exported from the root): a complete, self-sufficient modal, `createPortal` to `document.body` + dimmed backdrop + body scroll-lock + click-outside-to-close, wrapping `Dialog` with `asModal`. `Dialog` itself stays a bare shell for consumers that own their modal shell
- The root entry now re-exports a prop type for every root-exported component (`DialogProps`, `DialogOverlayProps`, `CartProps`, `TotalProps`, `PaymentMethodsProps`, `CalendarPEventDays`, `ICalEvent`, `HeroProps`, `ErrorProps`, `IconProps`, `ItemDetailProps`, `BannerProps`, ...) plus the nested data types consumers construct (`PostData`, `PostAuthor`, `PostReaction`, `AssetProps`, `PEventDay`, `ThemeList`, `CTAProp`)
- `IconKey` (`LibraryIconKey | (string & {})`) types `IconProps.icon` / `ButtonProps.icon`: editors autocomplete the built-in icon keys while any registered string still compiles
- Dark-mode token layer: a `.dark-mode` / `[data-theme="dark"]` block reassigns `--surface` / `--border` / `--text` / `--text-success-color` / `--shadow-*`, so the theme switch re-themes every token-driven surface instead of leaving white cards on a dark page
- `BurgerButton` `controls` prop (renders `aria-controls` only when provided); `Header` wires it to the toggled mobile nav's `id`

### Accessibility

- `prefers-reduced-motion` is now honored, the global motion kill-switch had a typo'd media feature (`prefers-reduced-inputdirection`) and never matched, so animations always ran (WCAG 2.3.3)
- `Select` sets `aria-invalid` / `aria-describedby`; `Field` and `Select` render the `${name}-error` node even when the label is hidden, so `aria-describedby` no longer dangles (WCAG 1.3.1 / 4.1.2)
- `BurgerButton` `aria-controls` no longer references a non-existent id
- Perceivable `:focus-visible` outlines on `.btn-main` and the theme-menu options (were a faint border / background shift): WCAG 2.4.7
- `jest-axe` coverage extended to `Dialog` (asModal), `Select` (with and without a visible label), and `ThemeMenu` (open listbox)

### Changed

- Design tokens: the highest-traffic SCSS vars (`$dark-primary`, `$danger`, `$rem` / `$rem05` / `$rem025`, `$border-radius` / `-sm` / `-lg`) now alias the canonical `:root` custom properties, so overriding a token re-skins the SCSS-driven partials too (they were previously frozen compiled literals). Values are unchanged, so light mode renders identically
- `CancelDialog` opts into `asModal` (focus trap + Escape + dialog role; was a non-modal `div`)
- Packaging: compiled tests, Storybook stories, and source maps are excluded from the published tarball via `files`-field negation patterns (a `.npmignore` is ignored once a `files` allowlist is present, verified with `npm pack`, which dropped the tarball from 935 to 402 files); `prepublishOnly` now runs `npm run build`; `clean` no longer reformats `src/`; `inlineSources` is off
- Dropped the inaccurate `mobile-first` keyword (the responsive system is desktop-first / max-width)
- `LICENSE`: fixed a typo in the grant clause and named the copyright holder

### Fixed

- `DataList` multi-select corrupted its saved set via substring matching (a value like `"category"` false-matched the item `"cat"`, and removal mangled overlapping entries): replaced with an exact-token array model
- `Form` `onViewPreview` was unreachable dead code; clicking the preview action now fires the callback
- `FormField` threw raw `Error`s on the render path (crashing the consumer tree with no error boundary): now degrades to a graceful fallback
- `$success` was a literal `#4bb161` (2.7:1, fails WCAG 1.4.3 AA) on the SCSS path while the CSS token was already the compliant `#2e7d46`: aligned
- `Input` coerces `value` to `""` so an initially-undefined value does not flip the input from uncontrolled to controlled
- `CopyButton` guards the clipboard write (try/catch, success state only on resolve) and clears its reset timer; `PageNotFound` clears its redirect timer on unmount
- `Bubbly` no longer runs ~2,400 `crypto.getRandomValues` calls per render to key decorative `div`s (uses the index)

---

## [3.3.0] - 2026-06-25

> Consolidated entry. The 3.0.0-3.3.0 releases (3.1.0/3.2.0/3.3.0 tagged 2026-06-25, 3.0.0 on 2026-04-03) were never cut into the changelog per-release, so their combined changes are recorded here. Releases from this point are cut individually.

### Added

- `React.forwardRef` on `Button` and `Input`: consumers can now attach DOM refs for focus management
- `useFormValidation` and `useValues` exported as public hooks for custom form UIs
- Storybook with Vite builder, live component documentation with stories for Button, IconButton, Input, and Icon
- `CHANGELOG.md`
- `ThemeMenu` molecule (`@nxs-molecules`). Listbox button theme picker that replaces the native `<select>` in the header. Follows the WAI ARIA authoring pattern for a listbox button (`aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`, `role="listbox"`, `role="option"` with `aria-selected`). Full keyboard support (Arrow, Home, End, Enter, Space, Escape, Tab), color swatch per theme, scales to many themes without a redesign
- `Post` molecule (`@nxs-molecules`). Editorial feed card with linkable title, author byline, locked 16:9 thumbnail, body with read more truncation, tags, and optional reactions footer
- `PostRow` molecule (`@nxs-molecules`). Compact list row variant. Fixes the invalid nested interactive elements pattern from the prior client implementation (remove button was inside the selection button)
- `PostDetail` organism (`@nxs-organism`). Full detail view with banner thumbnail, `h1` title, byline, reactions, and a `children` slot for the consumer's comment list
- `nxs-post` type declarations: `PostData`, `PostAuthor`, `PostReaction`, `PostCallbacks`, `PostProps`, `PostRowProps`, `PostDetailProps`
- Reading measure utilities: `.prose` (70ch), `.prose-narrow` (55ch), `.prose-wide` (80ch). Applied on the wrapper around body copy, not on individual paragraphs
- SCSS width tokens: `$content-max-narrow` (680px), `$content-max` (960px), `$content-max-wide` (1200px), `$card-max-compact` (320px), `$max-merch-card-width` (320px), `$max-post-card-width` (620px)
- Nav landmark `aria-label`s on primary, mobile, and footer navs
- `activePath` on `HeaderProps` and `NavbarProps` so the active page is marked with `aria-current="page"`
- Icons: `palette`, `chevronDown`, `checkMark`
- `:root` design-token defaults (`vars/_tokens.scss`) so the library renders standalone instead of silently depending on consumer-defined CSS custom properties
- `Button`: additive `className` (merges with the theme class rather than replacing it), `type` (enables a real form-submit button), `id`, and `style` props
- `isDisabled` alias on `Button` and `IconButton` (alongside the legacy `isDisable`) so the API can converge on one spelling without a breaking rename
- `Dialog`: opt-in `asModal` prop adding `role="dialog"`, `aria-modal`, `aria-labelledby`, a focus trap and Escape-to-close, backed by a new shared `useFocusTrap` hook (off by default so existing modal wrappers are unaffected)
- `Select`: `placeholder` prop (defaults to the previously hardcoded "Choose Selection")
- Component render tests (React Testing Library) for `Button`, `Select`, `Dialog`, the form inputs and the icon buttons; `jest-axe` accessibility assertions; `jest.setup.ts` wiring `@testing-library/jest-dom`
- `lint` and `test:ci` scripts plus a `prepublishOnly` gate (`tsc --noEmit` + tests) so a failing build cannot be published
- GitHub Actions CI running lint, type-check and tests on push and pull request

### Accessibility

- Form inputs (`Input`, `TextArea`, `InputCheckbox`) set `aria-invalid` and `aria-describedby`, and field errors render in a `role="alert"` live region (WCAG 3.3.1 / 4.1.3)
- Icon-only controls get real accessible names: `IconButton` accepts `aria-label` / `aria-expanded` / `aria-controls`; `CopyButton` announces copy success via an `aria-live` region; the `AuthField` password toggle and the hidden `UploadFile` input are labeled; `HintButton` exposes its disclosure state
- `Select` names its native control with the field name when the visible label is hidden, and associates the visible label via `id`
- Table header cells (`<th>`) get `scope="col"`
- `TextArea` and `InputQuantity` now set `id={name}` so the visible `<label htmlFor={name}>` is programmatically associated (WCAG 1.3.1 / 4.1.2); previously the textarea and quantity fields had a label pointing at no element
- Status badges (`.status-pending`, `.status-due-soon`, `.status-complete`, `.status-success`) are now self-contained and meet WCAG 1.4.3 AA: each pins a text color that clears 4.5:1 on its own background. The greens are darkened to `#2e7d46` so white badge text passes (~5.1:1); the old rules rendered green text on a green background (invisible)

### Security

- `safeUrl()` URL-scheme guard added (`@nxs-utils/data/safeUrl`, also exported from the root). Every anchor that renders a consumer/user-supplied URL (`Post`, `PostDetail`, `Navlink`, `ListItem`, `Footer`, `Hyperlink`, `UnsplashCredit`) now routes its `href` through it, neutralizing `javascript:` / `data:` / `vbscript:` schemes (incl. control-char obfuscation like `java\tscript:`) to `#`. This closes a stored-XSS vector on the post/feed surfaces. `UnsplashCredit` external links also gained `rel="noopener noreferrer"`

### Changed

- FontAwesome packages moved from `dependencies` to `peerDependencies`: prevents duplicate installs in consumer apps
- `ListItem` renders a real `<a>` anchor when `href` or `link` is present and a `<button>` when the item is an action. Active items receive `aria-current="page"`. No longer wraps `Button` / `IconButton`, so nav links look like links again
- `FormNavigation` rewritten with step semantics. Current step is a `<span>` with `aria-current="step"` instead of a disabled button (which dropped the current step out of the tab order). Numbered step circles, connector lines, and `aria-live="polite"` status
- `Footer` nav gains `aria-label="Footer"` and footer links use `.nav-link.footer-link` so they read as supporting nav
- `.post-detail-body` caps at `70ch` for proper reading measure
- `.post-card` width driven by the dedicated `$max-post-card-width` token (620px)
- `.merch-card` width driven by the dedicated `$max-merch-card-width` token (320px)
- Packaging: `sideEffects` changed from `false` to `["**/*.css"]` so bundlers never tree-shake the shipped stylesheet
- Packaging: top-level `types` now points to `./dist/@types/main.d.ts` (was a directory, which only resolved by accident via the exports map); stale `src/**/*.d.ts` removed from the published `files` list
- FontAwesome peer dependencies marked optional via `peerDependenciesMeta` (only the `Icon` / `Assets` path needs them)
- Documented that the package is ESM-only (no CommonJS build; requires a bundler or Node ESM)
- **BEHAVIOR CHANGE, `Total` checkout primitive:** the hardcoded 6.25% US sales tax is gone. Tax is now consumer-driven via a precomputed `tax` prop or a `taxRate` fraction, and **defaults to 0** (a shared checkout primitive must not invent a jurisdiction's rate). Added `currencySymbol` (default `$`) and `labels` props for i18n. Consumers that relied on the implicit 6.25% must now pass `tax`/`taxRate`. The tax row hides when the amount is 0
- `Form` `formId` is now optional (was required but only used by `PaginateForm`). When provided it is applied to the `<form>` element's `id`; `PaginateForm` falls back to the page index when a sub-form omits it
- README corrected: the Icon System list conflated the dependency-free built-in set with the opt-in FontAwesome set. It is now split, with the `registerFontawesomeIcons()` boot step documented. The `Form` usage example no longer passes a non-existent `name` prop or omits a (previously required) `formId`

### Fixed

- **Published types now resolve for consumers (was the biggest defect in the package).** Every component prop type was declared inside ambient `declare module "nxs-button"` / `"nxs-form"` / `"custom-props"` (etc.) blocks in `src/@types/*.d.ts`. Those blocks were never emitted into `dist`, yet ~118 shipped `.d.ts` files imported from them, so any consumer on `skipLibCheck:false` (or `node16`/`nodenext` resolution) got `TS2307 Cannot find module 'nxs-button'` across the whole prop surface, and everyone else silently got `any`. The ambient blocks are now real, exported modules (`src/@types/*.ts`) mapped via `tsconfig` `paths`, so `tsc-alias` rewrites the imports to relative paths and the type modules ship in `dist/@types/@types/`. Verified by a clean emit: 0 phantom `nxs-*`/`custom-props` specifiers remain in the emitted `.d.ts`. The headline prop types (`HeaderProps`, `FormProps`, `ButtonProps`, `SelectProp`, `CalendarProps`, `PostProps`, ...) are also re-exported from the package entry so consumers can import them by name from `nexious-library`
- `useRequiredProps`: `objLength(value) < 0` can never be true, changed to `=== 0` so empty objects are correctly flagged
- `useRequiredProps`: stale closure caused only the last error to survive, fixed with functional state update
- `useFormValidation`: `validateForm` was setting "validated" even when errors existed, fixed priority check
- `useFormValidation`: redundant `useEffect([formErrors])` was overriding the "green" submit status, removed
- `useFormValues`: double render (`setNewValues([]); setNewValues(oldValues)`): replaced with single set
- `Form.tsx`: `confirmRemovals || true` always evaluated to `true`: changed to `confirmRemovals ?? true`
- `Form.tsx`: `throw Error()` inside `useEffect` caused an unhandled rejection, changed to `console.error` + graceful recovery
- `HeroCard`: returning `<div />` on missing hero, changed to `null`
- `propChecker`: failed to distinguish `null` from objects and arrays from plain objects, added `isSameType` helper
- `Image`: missing `aria-label` on the "no image" button, added `aria-label="No image available"`
- `tsconfig.json`: removed deprecated `baseUrl`; added explicit `rootDir`; updated all path aliases
- `ThemeMenu` TS2322 where `wrapRef` was typed `HTMLDivElement` but attached to an `<li>`. Now typed as `HTMLLIElement`
- `PostRow` no longer nests interactive elements
- Added `@testing-library/dom` as an explicit devDependency. `@testing-library/react@16` requires it as a peer and it was previously missing, causing hook test suites to fail to load with `Cannot find module '@testing-library/dom'`
- `BurgerButton`: `aria-label` was inverted relative to the open/closed state (it said "open menu" while the menu was already open): swapped
- `Select`: no longer throws inside render when `onChange` is missing, and no longer renders an error card on missing `name`/`list`; it relies on the already-required types, so a misconfigured prop is a compile error instead of a runtime crash
- `useRequiredProps`: now flags an empty string, array, or object as missing (previously only `null`/`undefined`), matching its test suite
- `Header`: an empty `menu` array no longer blanks the entire header. Once `useRequiredProps` began flagging `[]` as missing, the old `lightColor === "red"` gate replaced the whole header (logo + utilities included) with an error block on every menu-less page (public landings, minimal apps, initial load). The header now renders its chrome whenever `menu` is present and only draws the nav when there are items; a genuinely absent `menu` prop still surfaces the developer error
- Removed a duplicate `$dim-color` SCSS declaration (kept the value already in effect via source order, so no rendered color changed)

### Removed

- Global `p { max-width: 400px }` in the typography reset. Line length is a container concern and the global cap broke every paragraph that lived inside a narrower or wider context. Use `.prose` utilities on the wrapper or a page level `$content-max-*` token instead
- `.card` no longer caps its own width. The base primitive is width agnostic; width is set by the page layout or by variant specific classes. The invalid `max-width: auto` mobile override was also removed
- `$max-card-width` SASS variable. Consumers should migrate to a dedicated variant token (`$max-post-card-width`, `$max-merch-card-width`, `$card-max-compact`), a page level content width (`$content-max-narrow`, `$content-max`, `$content-max-wide`), or set width on the page layout wrapper

### Migration notes

- Grep for `$max-card-width`. Replace with the appropriate variant or content token, or remove the cap and let the page wrapper drive width
- Grep for pages that relied on the global `p` max-width. Wrap body copy in a container with `.prose`, `.prose-narrow`, or `.prose-wide`
- For Post adoption, delete client local copies and import from `@nxs-molecules` and `@nxs-organism`. Map your domain `Post` type to `PostData` at the call site
- Pass `activePath` to `Header` so nav links mark the active page with `aria-current="page"`

---

## [2.9.5] - 2024

### Changed

- SCSS refactored to Dart Sass 3.0, replaced `@import` with `@use` / `@forward` throughout all stylesheets

---

## [2.9.4] - 2024

### Fixed

- Resolved remaining Sass deprecation warnings from `@import` usage

---

## [2.9.3] - 2024

### Added

- Additional FontAwesome icons added to the icon asset map

---

## [2.9.2] - 2024

### Changed

- Select fields now display the `label` value instead of `data` value

---

## [2.9.1] - 2024

### Changed

- Temporarily removed peer dependency constraints to unblock consumers on older setups

---

## [2.9.0] - 2024

### Added

- Initial `peerDependencies` declaration for React 18

---

## [2.8.0] - 2024

### Added

- Table component with header, body, and footer sections
- `SectionList` organism for grouped content display
- `HeaderContent` molecule for reusable header areas

### Changed

- Footer and navigation styling improvements
- Navigation items refactored to be DRY
- Component titles centered

---

## [2.7.x] - 2023-2024

### Added

- `CalendarEvents` template component
- Draggable button support, `onDragStart` / `onDragEnd` props on Button
- `Bubbly` background organism (blurred bubble effect)
- `Rating` component added to molecule layer
- `checkInverseCheckbox` validation for mutually exclusive checkboxes
- `Banner` organism
- `CopyButton` and `HintButton` molecules
- `DataList` field type for suggestion lists
- Entry pagination, toggle between active form entries
- `CardTextBubble` organism
- Checklist icon support in CalendarEvents
- Date picker with active-day selection and event injection
- Thumbnail property on `Select` options
- Submit icon prop on Form
- Brand icon support (FontAwesome brands)
- Notification ping on IconButton
- `UserCard` organism

### Fixed

- Select wrapper now fits parent width correctly
- Hint button prop drilling fixed
- Calendar: active day no longer resets when a day is clicked
- Calendar: AM/PM hidden for time-choice selection
- Form entries: only one new field added per group (duplicate guard)
- Checkbox no longer creates duplicate entries on re-check

### Changed

- `onchange` events consolidated, single update function handles all field types
- `onchange` now passes value string rather than the raw DOM event
- `formatEntry` extracted as reusable helper
- Form entry values only extend when checked

---

## [2.6.x] - 2023

### Added

- `Dialog` component (modal overlay)
- Scroll controls with cardinal-direction overflow indicators
- Preview mode, view form changes live before submitting
- `DataList` selection with toggle and reset
- Disabled prop on Form
- `active` prop for navigation items
- Grid styling improvements
- Form field responsiveness

### Fixed

- Unique list message now resets correctly between selections
- Empty array values filtered out from entries before submission
- Navigation weeks widths corrected on mobile

### Changed

- `Dialog` added to public entry point
- Hero component made DRY, props consolidated
- Navigation menu schema updated
- Removal confirmation dialog added with "don't show again" option

---

## [2.5.x] - 2023

### Added

- Clearable selection on form fields
- Color prop on Icon component
- Icon data expanded (LinkedIn and others)
- App-card styles
- Navigation icons

### Changed

- Menu items normalised to same height
- Alternative escape method for modal/dialog close
- `themeList` separated from main header props

---

## [2.4.x] - 2023

### Added

- `PaginateForm` template with mini navigation between form pages
- Form hero styling
- Media links and footer media section
- `InputCheckbox` prop type
- Burger menu closes on outside click
- Count schema for number fields (min/max validation)
- Price field type
- `PaymentMethods`, `Total`, and `Cart` checkout organisms
- `MerchCard` organism with CTA buttons
- Scroll made optional on long forms
- Navbar update-theme prop

### Fixed

- PropType checker: skip validation when proptype already exists
- File submission: field name now correctly attached to file value
- FormData: non-file values now included alongside file uploads
- Cart row schema aligned with form schema
- Number field validation fixed
- Z-index optimised to prevent view obstruction

### Changed

- Components moved into organism layer
- `onchange` consolidated across all field types
- `formatEntry` helper centralised for DRY entry formatting
- Removed sold-out items from add-to-cart flow

---

## [2.3.x] - 2023

### Added

- Calendar preview mode
- Form data formatting helpers (`formatFormData`, `formatPreviewData`)
- `onClick` prop on HeroCard
- Entry values: show all initial entry fields on load

### Changed

- File structure reorganised, components grouped by atomic layer
- Form entries optimised (duplicate guards, ordering fixed)
- Select active state now unique per field (no cross-field bleed)
- Theme moved to main entry point

---

## [2.2.x] - 2023

### Added

- Form field multiplication, add/remove additional entries with a button click
- Entry data toggled by checkbox state
- Field headings displayed alongside checkbox entries
- Labels, placeholders, and types carried into new entry fields
- Form fields added to molecule layer

### Changed

- Initial form setup moved to `initForm` helper
- Entry toggle logic consolidated

---

## [2.1.x] - 2023

### Added

- Atoms exported from main entry point
- Multiple TypeScript module declaration files added for all component groups

### Changed

- Build pipeline cleaned and stabilised for first typed release

---

## [2.0.x] - 2023

### Added

- Full TypeScript migration, all component props typed with custom `.d.ts` module declarations
- Watcher script to programmatically add types to the build output
- `PaginateForm` navigation with prev/next controls
- `tsc-alias` for resolving path aliases in compiled output
- Scripts directory for build automation

### Changed

- Templates set as the main entry point
- One shared Card module replaces multiple card variants

---

## [1.4.0] - 2022

### Changed

- README updated with usage examples and documentation

---

## [1.3.0] - 2022

### Added

- File upload support, select and upload images through the form
- Custom form labels, placeholders, and types
- Auth form field with password strength validation and visible-toggle
- `Loading` error component
- Cart row component
- Calendar with fully dynamic weeks, month navigation, and event injection
- Ping count on calendar events
- Language / locale toggle on navigation
- `PageNotFound` component

### Fixed

- Form values correctly sent via FormData when uploading files
- Label display bug resolved
- CORS issue with hero image (`crossOrigin="anonymous"`)
- Only update file state when a new file is selected
- Responsive widths for form and navigation

### Changed

- `onSubmit` renamed from earlier `submit` prop
- DRY pass applied across Button, Label, Hero, and Calendar components

---

## [1.2.x] - 2022

### Added

- Path aliases via `tsc-alias` and `tsconfig` `paths`
- Nodemon integration for dev watching
- CSS bundled into build output (SCSS partials loaded via Sass)
- Icon enum for type-safe icon name references

### Changed

- Migrated from Webpack to `tsc` + `tsc-alias` build pipeline
- Switched to absolute imports throughout the source tree
- Relative imports removed

---

## [1.1.x] - 2022

### Added

- Molecule layer, IconButton, Spinner, Select, Label, Input, form field molecules
- Table component (header, body, data cells)
- Card header and card body atoms
- Hero component
- Burger button with navigation dropdown
- SCSS partial system with mixin support
- Rollup build configuration (later replaced by tsc)

---

## [1.0.x] - 2022

### Added

- Initial library scaffold
- Header, Footer, and navigation templates
- Calendar component with tile placement, month traversal, and event listing
- HeroCard, CardTextBubble, UserCard organisms
- Button, Icon atoms
- Ping count notification badge
- Logo and app-name props on Header

[Unreleased]: https://github.com/carlos-hereee/nexious-library/compare/v3.3.9...HEAD
[3.3.9]: https://github.com/carlos-hereee/nexious-library/compare/v3.3.2...v3.3.9
[3.3.2]: https://github.com/carlos-hereee/nexious-library/compare/v3.3.0...v3.3.2
[3.3.0]: https://github.com/carlos-hereee/nexious-library/compare/v2.9.5...v3.3.0
[2.9.5]: https://github.com/carlos-hereee/nexious-library/compare/v2.9.4...v2.9.5
[2.9.4]: https://github.com/carlos-hereee/nexious-library/compare/v2.9.3...v2.9.4
[2.9.3]: https://github.com/carlos-hereee/nexious-library/compare/v2.9.2...v2.9.3
[2.9.2]: https://github.com/carlos-hereee/nexious-library/compare/v2.9.1...v2.9.2
[2.9.1]: https://github.com/carlos-hereee/nexious-library/compare/v2.9.0...v2.9.1
[2.9.0]: https://github.com/carlos-hereee/nexious-library/compare/v2.8.0...v2.9.0
[2.8.0]: https://github.com/carlos-hereee/nexious-library/compare/v2.7.25...v2.8.0
[2.7.25]: https://github.com/carlos-hereee/nexious-library/compare/v2.7.0...v2.7.25
[2.7.0]: https://github.com/carlos-hereee/nexious-library/compare/v2.6.6...v2.7.0
[2.6.6]: https://github.com/carlos-hereee/nexious-library/compare/v2.6.0...v2.6.6
[2.6.0]: https://github.com/carlos-hereee/nexious-library/compare/v2.5.1...v2.6.0
[2.5.1]: https://github.com/carlos-hereee/nexious-library/compare/v2.5.0...v2.5.1
[2.5.0]: https://github.com/carlos-hereee/nexious-library/compare/v2.4.3...v2.5.0
[2.4.3]: https://github.com/carlos-hereee/nexious-library/compare/v2.4.0...v2.4.3
[2.4.0]: https://github.com/carlos-hereee/nexious-library/compare/v2.3.4...v2.4.0
[2.3.4]: https://github.com/carlos-hereee/nexious-library/compare/v2.3.0...v2.3.4
[2.3.0]: https://github.com/carlos-hereee/nexious-library/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/carlos-hereee/nexious-library/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/carlos-hereee/nexious-library/compare/v2.0.1...v2.1.0
[2.0.1]: https://github.com/carlos-hereee/nexious-library/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/carlos-hereee/nexious-library/compare/v1.4.0...v2.0.0
[1.4.0]: https://github.com/carlos-hereee/nexious-library/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/carlos-hereee/nexious-library/compare/v1.2.6...v1.3.0
[1.2.6]: https://github.com/carlos-hereee/nexious-library/compare/v1.2.0...v1.2.6
[1.2.0]: https://github.com/carlos-hereee/nexious-library/compare/v1.1.14...v1.2.0
[1.1.14]: https://github.com/carlos-hereee/nexious-library/compare/v1.1.0...v1.1.14
[1.1.0]: https://github.com/carlos-hereee/nexious-library/compare/v1.0.14...v1.1.0
[1.0.14]: https://github.com/carlos-hereee/nexious-library/releases/tag/v1.0.14
