import path from "path";
import { execFileSync } from "child_process";
import { render, screen } from "@testing-library/react";
import type { FieldEntryProps } from "nxs-form";
import type { PostData } from "nxs-post";
import Post from "@nxs-molecules/post/Post";
import PostRow from "@nxs-molecules/post/PostRow";
import EntryNavigator from "@nxs-molecules/forms/EntryNavigator";
import FormNavigation from "@nxs-organism/navigation/FormNavigation";
import Table from "@nxs-organism/table/Table";

/**
 * Resilience: long strings, direction, and zero/one/many.
 *
 * The honest scope, stated up front because it decides what belongs in this file. jsdom does no
 * layout: there is no box model, no flexbox resolution, no line breaking. It therefore CANNOT
 * tell you that a row overflowed, that a label got clipped, or that a badge landed on the wrong
 * edge. Those live in Foundation/States/Resilience in Storybook and are checked by eye.
 *
 * What IS mechanically checkable, and is what this file covers:
 *
 *  ① The compiled stylesheet. Compiling src/stylesheets/index.scss and asserting on the RESULT
 *    is a measurement, not a guess: it is the same CSS the package ships. That makes the shrink
 *    floors and the clip-plus-ellipsis pairing real contracts instead of comments.
 *  ② DOM invariance. A component must render the same element tree whether its content is two
 *    characters or two hundred, and whether it sits under dir="ltr" or dir="rtl". Both hold
 *    today, and both are worth locking: the moment a component branches on either, RTL and
 *    localization stop being a CSS problem and become a code problem.
 *  ③ The full string stays reachable. Where a surface clips, the untruncated text has to survive
 *    somewhere assistive tech and a tooltip can reach it, or the clip is data loss.
 *  ④ Zero and one. The count of rendered nodes at the boundaries, and the wording at one, which
 *    is where "1 items" gets shipped.
 */

// ── Fixtures ────────────────────────────────────────────────────────────────────
// 62 characters with no space, hyphen or slash. The punctuation matters: UAs take a line-break
// opportunity after "/" and "-", so a long URL wraps on its own and would prove nothing.
const UNBROKEN = "a7f3c1e9b2d84a6f905c3e17bb42d0c8f61ae5307d9c4b28e0f1a6d3c5b90e7";
const COMPOUND = "Rindfleischetikettierungsuberwachungsaufgabenubertragungsgesetz";

const shortPost: PostData = {
  postId: "p",
  title: "Hours",
  body: "Short.",
  createdBy: { name: "Ana", handle: "ana" },
  createdAt: "2026-08-10T12:00:00.000Z",
};
const longPost: PostData = { ...shortPost, title: UNBROKEN, body: UNBROKEN, createdBy: { name: COMPOUND, handle: UNBROKEN } };

const field = (name: string, value: string) => ({
  name,
  value,
  type: "text",
  label: name,
  placeholder: "",
  fieldId: `${name}-${value}`,
});

// Element tree with the text stripped out. Two renders that differ only in their strings must
// produce identical arrays; a difference means the component branched on content length.
const shape = (root: HTMLElement): string[] =>
  Array.from(root.querySelectorAll("*")).map((el) => `${el.tagName}.${el.getAttribute("class") || ""}`);

// ── ① The compiled stylesheet ───────────────────────────────────────────────────

type CssRule = { selector: string; declarations: string };

// A brace-counting scan rather than a regex. Nested at-rules (@media, @keyframes) put braces
// inside what a naive `selector { ... }` pattern reads as one block, and the library has both.
const parseRules = (css: string): CssRule[] => {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules: CssRule[] = [];
  const open: string[] = [];
  let buffer = "";
  Array.from(withoutComments).forEach((character) => {
    if (character === "{") {
      open.push(buffer.trim());
      buffer = "";
    } else if (character === "}") {
      const selector = open.pop() || "";
      // An at-rule's own buffer holds only the whitespace left after its children were emitted,
      // so skipping it drops the wrapper and keeps every leaf rule inside it.
      if (selector && !selector.startsWith("@")) rules.push({ selector, declarations: buffer });
      buffer = "";
    } else buffer += character;
  });
  return rules;
};

let rules: CssRule[] = [];
let compiledCss = "";
const declarationsFor = (selector: string): string =>
  rules
    .filter((rule) => rule.selector === selector)
    .map((rule) => rule.declarations)
    .join(" ");

// Compiled in a CHILD process, not through sass's JS API. dart-sass resolves imports through a
// filesystem shim that throws a Dart-level NullError under jest's jsdom environment (its Windows
// real-case-path lookup casts the failure to the wrong exception type), so the in-process call
// cannot work in this file. The CLI in a plain node process is the same compiler and the same
// output, which is the part that matters: this suite asserts against the CSS the package ships,
// not against a copy of it.
const ROOT = path.resolve(__dirname, "../../..");

beforeAll(() => {
  const css = execFileSync(
    process.execPath,
    [path.join(ROOT, "node_modules", "sass", "sass.js"), path.join("src", "stylesheets", "index.scss"), "--no-source-map"],
    { cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }
  );
  compiledCss = css;
  rules = parseRules(css);
});

describe("compiled stylesheet: long strings", () => {
  it("compiles to rules this test can read", () => {
    expect(rules.length).toBeGreaterThan(100);
  });

  // The generic invariant, and the reason this suite compiles the sheet at all. A rule that sets
  // nowrap AND clips has decided the string may be cut; without text-overflow the cut is silent
  // and reads to the user as missing data rather than as more text.
  it("never clips text without marking the cut", () => {
    const clipping = rules.filter(
      (rule) => /white-space:\s*nowrap/.test(rule.declarations) && /overflow:\s*hidden/.test(rule.declarations)
    );
    // .sr-only is the one deliberate exception: it is visually hidden by a 1px clip rect, so it
    // has no visible edge for an ellipsis to sit on and the text is read aloud in full anyway.
    const unmarked = clipping
      .filter((rule) => !/text-overflow:\s*ellipsis/.test(rule.declarations))
      .map((rule) => rule.selector)
      .filter((selector) => selector !== ".sr-only");

    expect(clipping.length).toBeGreaterThan(0);
    expect(unmarked).toEqual([]);
  });

  // A flex item's default min-width is its own content, so `flex: 1` alone does not make a
  // column shrinkable. Each of these is a container whose children hold user text, and each
  // blew its row out before the floor was added.
  it.each([
    [".post-card-author", "a display name in the feed byline"],
    [".post-card-handle", "a handle beside that display name"],
    [".nav-tab-bar .nav-item", "a localized label in the bottom tab bar"],
    [".container-row > *", "a wide child in an equal-columns row"],
    [".field-shell", "a wide control inside a form field"],
    [".post-row-content", "a long title in a list row"],
  ])("%s carries a shrink floor so %s cannot widen its parent", (selector) => {
    expect(declarationsFor(selector)).toMatch(/min-width:\s*0/);
  });

  // Both halves of the byline, because fixing one alone only moves the blowout to the other:
  // whichever sibling still resolves its own content as a minimum is the one that sets the row's.
  it("gives the byline a way to break a long handle rather than a floor alone", () => {
    expect(declarationsFor(".post-card-handle")).toMatch(/overflow-wrap:\s*anywhere/);
  });

  // The stale-plan check, kept as a regression lock. The plan handed to Phase 5 claimed this
  // rule still set nowrap and clipped localized step names; it does not, and must not again.
  it("lets a localized form step name wrap instead of clipping it", () => {
    const declarations = declarationsFor(".form-step-name");

    expect(declarations).toMatch(/overflow-wrap:\s*anywhere/);
    expect(declarations).not.toMatch(/white-space:\s*nowrap/);
  });
});

// Root CLAUDE.md rule 24 bans a horizontal scroll bar. lint:css refuses a new one in the source;
// these lock the two behaviors the library sweep (2026-12 item 403, Phase 4) put in its place, as
// the shipped CSS rather than as a source pattern a refactor could move.
describe("compiled stylesheet: no sideways scroll", () => {
  // The Table's scroll box is the named size container its stacked layout queries, so a stacked
  // table becomes cards whenever its own box is narrow, not only on a narrow viewport.
  it("makes the Table scroll box the nxs-table container", () => {
    expect(declarationsFor(".nxs-table-scroll")).toMatch(/container:\s*nxs-table\s*\/\s*inline-size/);
  });

  it("stacks the opted in Table by that container rather than by the viewport", () => {
    expect(compiledCss).toMatch(/@container nxs-table \(max-width: [0-9.]+px\)\s*\{[^}]*\.nxs-table-stacked thead/);
    expect(compiledCss).not.toMatch(/@media[^{]*\{\s*\.nxs-table-stacked thead/);
  });

  it.each([
    [".nxs-pill-nav", /flex-wrap:\s*wrap/],
    [".nxs-metric-row-scroll", /flex-wrap:\s*wrap/],
    [".nxs-dev-error-code", /white-space:\s*pre-wrap/],
    [".nxs-dev-error-shape", /white-space:\s*pre-wrap/],
  ])("%s wraps instead of scrolling sideways", (selector, expected) => {
    const declarations = declarationsFor(selector);

    expect(declarations).toMatch(expected);
    expect(declarations).not.toMatch(/overflow-x:\s*(auto|scroll)/);
  });

  // The week time grid used `overflow: auto` over rows with a seven day floor, a sideways bar on
  // any narrow container that an overflow-x grep never saw (the Calendar tab grade's F1). The
  // shorthand is checked too, because `overflow: auto` scrolls both axes.
  it("scrolls the week time grid on its block axis only", () => {
    const declarations = declarationsFor(".calendar-time-grid-scroll");

    expect(declarations).toMatch(/overflow-y:\s*auto/);
    expect(declarations).toMatch(/overflow-x:\s*hidden/);
    expect(declarations).not.toMatch(/(^|[\s;])overflow:\s*(auto|scroll)/);
  });

  it("lets the week time grid's day columns shrink to the box instead of forcing a floor", () => {
    const floored = rules
      .filter((rule) => rule.selector.includes("calendar-time-grid"))
      .filter((rule) => /min-width:[^;]*--calendar-day-min-width/.test(rule.declarations))
      .map((rule) => rule.selector);

    expect(floored).toEqual([]);
    expect(declarationsFor(".calendar-time-grid-row")).toMatch(/minmax\(0,\s*1fr\)/);
  });
});

describe("compiled stylesheet: direction", () => {
  // The three floating affordances in the library. Each is positioned against an edge, and an
  // edge is the one place a physical property becomes a functional bug rather than a cosmetic
  // one: anchored to a fixed side, a popover opens away from its trigger and off screen.
  it.each([
    [".theme-menu-list", /inset-inline-end/],
    [".search-box-icon", /inset-inline-start/],
    [".search-box-action", /inset-inline-end/],
  ])("%s anchors logically so it stays with its trigger under rtl", (selector, expected) => {
    const declarations = declarationsFor(selector);

    expect(declarations).toMatch(expected);
    // The physical twin must be gone, not merely overridden. Both present is a coin flip decided
    // by source order, which is how a "fixed" RTL bug comes back in a later build.
    expect(declarations).not.toMatch(/(^|[\s;])(left|right):/);
  });

  // The library ships no [dir="rtl"] block and no direction-aware markup, which is the design:
  // RTL support is meant to be entirely a property of the stylesheet. This locks that in, so a
  // future lane that reaches for a JS branch has to argue for it rather than slip it in.
  it.each([
    ["Post", <Post post={shortPost} key="post" />],
    ["PostRow", <PostRow post={shortPost} key="row" />],
    ["FormNavigation", <FormNavigation formOrder={["details", "hours"]} pageNumber={0} onClick={() => {}} key="nav" />],
  ])("%s renders an identical tree under rtl", (_name, element) => {
    const ltr = render(<div dir="ltr">{element}</div>);
    const ltrShape = shape(ltr.container);
    ltr.unmount();

    const rtl = render(<div dir="rtl">{element}</div>);

    expect(shape(rtl.container)).toEqual(ltrShape);
  });
});

// True when the selector is one :where( ... ) whose closing paren is the last character, so no
// part of it (a pseudo-class, an attribute, a descendant) adds specificity outside the wrapper.
const isWhollyInsideWhere = (selector: string): boolean => {
  if (!selector.startsWith(":where(")) return false;
  const wrapperOpen = ":where(".length;
  let depth = 1;
  for (let index = wrapperOpen; index < selector.length; index += 1) {
    if (selector[index] === "(") depth += 1;
    if (selector[index] === ")") depth -= 1;
    if (depth === 0) return index === selector.length - 1;
  }
  return false;
};

describe("compiled stylesheet: the 5.0.0 compatibility rule", () => {
  // 5.0.0 reaches the current client a month before Plan B (2026-11 item 332) moves it, so the
  // nxs classes Select renders beside its 4.x hooks must not outweigh anything: a plain class rule
  // beats the element reset's font-size: inherit and retypes every client select. Every selector
  // that names the nxs-select wrapper or its clear button has to sit wholly inside :where(). The
  // control hook, .nxs-select-control, carries no rules at all (2026-12 item 458: the element
  // reset owns the control's look), which the Filled select suite below pins.
  it("keeps every nxs-select rule at zero specificity", () => {
    const selectors = rules
      .flatMap((rule) => rule.selector.split(","))
      .map((selector) => selector.trim())
      .filter((selector) => /\.nxs-select(-clear)?(?![\w-])/.test(selector));

    expect(selectors.length).toBeGreaterThan(0);
    expect(selectors.filter((selector) => !isWhollyInsideWhere(selector))).toEqual([]);
  });

  // Even a zero specificity rule applies wherever a caller sets nothing, and three client callers
  // pass SearchBar no className at all, so the nxs-search hooks carry no rules until Plan B.
  it("gives the nxs-search hooks no rules", () => {
    const targeting = rules.filter((rule) => /\.nxs-search(-input)?(?![\w-])/.test(rule.selector)).map((rule) => rule.selector);

    expect(targeting).toEqual([]);
  });
});

// 2026-12 item 458: the select ELEMENT draws the Filled look from the reset, so a bare <select> and
// the library Select are one control. These pin the shipped CSS, because the failure modes are all
// cascade ones a source grep cannot see: a class rule that outranks the reset, a state that colors
// the wrong edge, block padding that clips descenders, or a theme block missing its chevron.
const selectorList = (rule: CssRule): string[] => rule.selector.split(",").map((selector) => selector.replace(/\s+/g, " ").trim());
const SELECT_INVALID_SELECTOR = /^select\[aria-invalid="?true"?\]$/;

describe("compiled stylesheet: the Filled select", () => {
  // The forced colors fallback is also a bare `select` rule once the @media wrapper is dropped, so
  // the Filled rule is the one that sets appearance: none.
  const filledSelect = (): string =>
    rules
      .filter((rule) => rule.selector === "select" && /appearance:\s*none/.test(rule.declarations))
      .map((rule) => rule.declarations)
      .join(" ");

  it("drops the OS arrow and draws the token chevron on every select", () => {
    const declarations = filledSelect();

    expect(declarations).toMatch(/(^|[\s;])appearance:\s*none/);
    expect(declarations).toMatch(/background-image:\s*var\(--select-chevron\)/);
    expect(declarations).toMatch(/background-repeat:\s*no-repeat/);
  });

  it("stays full width; only the Compact pill sizes to its content", () => {
    expect(filledSelect()).toMatch(/(^|[\s;])width:\s*100%/);
  });

  // TECH_DEBT-PART-13, the Meetings entry, item 1: a hard 36px height with 8px block padding and a
  // 2px bottom border clipped descenders. The select carries no block padding and pins the tight
  // line height with the longhand, since the font shorthand would reset it.
  it("carries no block padding, so descenders fit the 36px control", () => {
    const declarations = filledSelect();

    expect(declarations).toMatch(/padding-block:\s*0/);
    expect(declarations).toMatch(/height:\s*var\(--control-height\)/);
    expect(declarations).toMatch(/line-height:\s*var\(--line-height-tight\)/);
    expect(declarations).not.toMatch(/(^|[\s;])font:/);
  });

  it("marks the field with a 2px bottom edge in --input-border and keeps focus visible", () => {
    const declarations = filledSelect();

    expect(declarations).toMatch(/border-bottom:\s*2px solid var\(--input-border\)/);
    expect(declarations).toMatch(/background-color:\s*var\(--surface-2\)/);
    expect(declarations).not.toMatch(/outline:\s*none/);
    expect(declarationsFor("select:focus-visible")).toMatch(/outline:\s*var\(--focus-ring\)/);
  });

  // The bottom edge is the Filled control's only boundary, so the invalid edge must clear 1.4.11's
  // 3:1 on --surface-2, which --danger-border does not in any theme.
  it("draws the invalid edge in --danger-text, never --danger-border", () => {
    const invalid = rules.filter((rule) => selectorList(rule).some((selector) => SELECT_INVALID_SELECTOR.test(selector)));

    expect(invalid.map((rule) => rule.declarations).join(" ")).toMatch(/border-bottom-color:\s*var\(--danger-text\)/);
    const selectDanger = rules
      .filter((rule) => selectorList(rule).some((selector) => /^select(?![\w-])/.test(selector)))
      .filter((rule) => /--danger-border/.test(rule.declarations));
    expect(selectDanger.map((rule) => rule.selector)).toEqual([]);
  });

  // At class specificity any of these would beat the element reset: padding would put the chevron
  // over the text, width would hold the pill at full width, a border would redraw the old box.
  it("gives the 4.x .select class and the nxs-select-control hook no look of their own", () => {
    const classRules = rules.filter((rule) => /\.select(?![\w-])/.test(rule.selector));
    const styledClassRules = classRules
      .filter((rule) => /(^|[\s;])(width|min-height|padding[\w-]*|border[\w-]*):/.test(rule.declarations))
      .map((rule) => rule.selector);

    expect(styledClassRules).toEqual([]);
    expect(rules.filter((rule) => rule.selector.includes("nxs-select-control")).map((rule) => rule.selector)).toEqual([]);
  });

  // Read from the raw CSS rather than the parsed rules: the sheet opens with @charset, so the
  // brace scan folds the first :root block into an at-rule and skips it. Each stroke is that
  // block's --text-muted, the hand kept mirror _tokens.scss documents.
  it.each([
    ["light", /(^|[};])\s*:root\s*\{[^}]*--select-chevron:[^};]*%236b7280/],
    ["dark", /\.dark-mode,\s*\[data-theme="?dark"?\]\s*\{[^}]*--select-chevron:[^};]*%237c8ba1/],
    ["Arcane", /\.arcane-mode\s*\{[^}]*--select-chevron:[^};]*%238480a8/],
  ])("declares --select-chevron in the %s theme block", (_theme, pattern) => {
    expect(compiledCss).toMatch(pattern);
  });

  // A transparent pill must not hand the native option list a transparent fill.
  it("gives the native option list an opaque surface and the body text", () => {
    const declarations = declarationsFor("option");

    expect(declarations).toMatch(/background-color:\s*var\(--surface\)/);
    expect(declarations).toMatch(/(^|[\s;])color:\s*var\(--text\)/);
  });

  // The disabled select restates the chevron to undo the global [disabled] background shorthand, so
  // it has to be named in the forced colors fallback too or it would keep the baked stroke there.
  it("keeps the chevron on a disabled select", () => {
    expect(declarationsFor("select:disabled")).toMatch(/background-image:\s*var\(--select-chevron\)/);
  });

  it("hands the control back to the platform in forced colors, so the native arrow returns", () => {
    expect(compiledCss).toMatch(
      /@media \(forced-colors: active\)\s*\{\s*select,\s*select:disabled\s*\{[^}]*appearance:\s*auto;[^}]*background-image:\s*none;[^}]*border:\s*1px solid ButtonText/
    );
  });
});

// 2026-12 item 458 Phase 2: the Compact pill. The failure modes are cascade ones again: a breakpoint
// literal drifting from devices(tablet), a touch pill left at 32px, or a pill state that loses to
// the reset's and colors one or three edges of a round control.
type MediaBlock = { prelude: string; body: string };

// Every @media block with its own body, found by counting braces from each @media so a nested
// rule's closing brace never ends the block early.
const mediaBlocks = (css: string): MediaBlock[] => {
  const blocks: MediaBlock[] = [];
  let searchFrom = 0;
  for (;;) {
    const start = css.indexOf("@media", searchFrom);
    if (start === -1) return blocks;
    const open = css.indexOf("{", start);
    let depth = 1;
    let index = open + 1;
    while (depth > 0 && index < css.length) {
      if (css[index] === "{") depth += 1;
      if (css[index] === "}") depth -= 1;
      index += 1;
    }
    blocks.push({ prelude: css.slice(start, open).trim(), body: css.slice(open + 1, index - 1) });
    searchFrom = open + 1;
  }
};

// The pill's whole recipe, which every route to it must carry.
const PILL_DECLARATIONS = [
  /(^|[\s;])width:\s*auto/,
  /max-width:\s*100%/,
  /min-inline-size:\s*8ch/,
  /(^|[\s;])height:\s*var\(--select-pill-height\)/,
  // Without its own floor the reset's min-height: var(--control-height) holds the 32px pill at 36.
  /min-height:\s*var\(--select-pill-height\)/,
  /(^|[\s;])border:\s*1px solid var\(--input-border\)/,
  /border-radius:\s*var\(--radius-full\)/,
  /background-color:\s*transparent/,
  /font-weight:\s*var\(--font-semibold\)/,
];

describe("compiled stylesheet: the Compact pill", () => {
  const pillBlocks = (): MediaBlock[] => mediaBlocks(compiledCss).filter((block) => block.body.includes("--select-pill-height"));

  it("declares the 32px opted in pill height beside the other control heights", () => {
    expect(compiledCss).toMatch(/--select-pill-height:\s*32px/);
  });

  it("gives the nxs-select-pill opt in the whole pill recipe", () => {
    const declarations = declarationsFor(".nxs-select-pill select");

    PILL_DECLARATIONS.forEach((pattern) => expect(declarations).toMatch(pattern));
    expect(declarationsFor(".nxs-select-pill")).toMatch(/width:\s*fit-content/);
  });

  // devices(tablet) is max-width 770px; the owner's "Either, first wins" is these two blocks.
  it.each([
    ["the 770px width", /^@media only screen and \(max-width: 770px\)$/],
    ["a coarse pointer", /^@media \(pointer: coarse\)$/],
  ])("turns every select into the 44px pill on %s", (_trigger, prelude) => {
    const blocks = pillBlocks().filter((block) => prelude.test(block.prelude));

    expect(blocks).toHaveLength(1);
    const blockRules = parseRules(blocks[0].body);
    const ruleFor = (selector: string) =>
      blockRules
        .filter((rule) => rule.selector === selector)
        .map((rule) => rule.declarations)
        .join(" ");

    expect(ruleFor(":root")).toMatch(/--select-pill-height:\s*var\(--control-height-large\)/);
    PILL_DECLARATIONS.forEach((pattern) => expect(ruleFor("select")).toMatch(pattern));
    expect(ruleFor(".select-wrapper")).toMatch(/width:\s*fit-content/);
  });

  it("writes no breakpoint of its own: the width trigger is devices(tablet)", () => {
    const preludes = pillBlocks().map((block) => block.prelude);

    expect(preludes.sort()).toEqual(["@media (pointer: coarse)", "@media only screen and (max-width: 770px)"]);
  });

  // Each reset state is (0,2,1) or (0,1,1) and colors one or three edges. The pill's version has to
  // come LATER in the sheet and color all four sides, or a round pill shows a broken outline.
  it.each([
    ["hover", "select:hover:not(:disabled)", "select:hover:not(:disabled)", /border-color:\s*var\(--text-muted\)/],
    ["focus-visible", "select:focus-visible", "select:focus-visible:not(:disabled)", /border-color:\s*var\(--focus-ring-color\)/],
    ["invalid", 'select[aria-invalid="true"]', "select[aria-invalid=true]:not(:disabled)", /border-color:\s*var\(--danger-text\)/],
  ])("emits the pill's %s state after the reset's, on all four sides", (_state, resetSelector, pillSelector, edge) => {
    const normalized = (selector: string) => selector.replace(/"/g, "");
    const indexOf = (selector: string, fromIndex = 0) =>
      rules.findIndex((rule, index) => index >= fromIndex && selectorList(rule).some((one) => normalized(one) === normalized(selector)));
    const resetIndex = indexOf(resetSelector);

    expect(resetIndex).toBeGreaterThan(-1);
    // Searched from just past the reset's rule, since the automatic hover pill shares its selector.
    [pillSelector, `.nxs-select-pill ${pillSelector}`].forEach((selector) => {
      const pillIndex = indexOf(selector, resetIndex + 1);
      expect(pillIndex).toBeGreaterThan(resetIndex);
      expect(rules[pillIndex].declarations).toMatch(edge);
    });
  });

  // A pointer resting on a focused or invalid pill must not repaint its edge, so focus and invalid
  // follow hover in the sheet at hover's weight, and invalid follows focus as it does in the reset.
  it("orders the pill states hover, focus-visible, invalid", () => {
    const pillStateIndex = (selector: string) => rules.findIndex((rule) => selectorList(rule).includes(selector));
    const hover = pillStateIndex(".nxs-select-pill select:hover:not(:disabled)");
    const focus = pillStateIndex(".nxs-select-pill select:focus-visible:not(:disabled)");
    const invalid = pillStateIndex(".nxs-select-pill select[aria-invalid=true]:not(:disabled)");

    expect(hover).toBeGreaterThan(-1);
    expect(focus).toBeGreaterThan(hover);
    expect(invalid).toBeGreaterThan(focus);
  });

  // The Move to select fits its content (the owner's "Fit content too") and keeps its 44px floor.
  it("lets the board card Move to select fit its content", () => {
    expect(declarationsFor(".nxs-board-card-move select")).not.toMatch(/(^|[\s;])width:/);
    expect(declarationsFor(".nxs-board-card-move select")).toMatch(/min-height:\s*var\(--tap-target-min\)/);
    expect(declarationsFor(".nxs-board-card-move .select-wrapper")).toBe("");
  });
});

describe("long strings do not change the DOM", () => {
  it.each([
    ["Post", <Post post={shortPost} key="s" />, <Post post={longPost} key="l" />],
    ["PostRow", <PostRow post={shortPost} key="s" />, <PostRow post={longPost} key="l" />],
  ])("%s renders the same element tree for a 62 character token as for a word", (_name, small, large) => {
    const brief = render(small);
    const briefShape = shape(brief.container);
    brief.unmount();

    const verbose = render(large);

    expect(shape(verbose.container)).toEqual(briefShape);
  });
});

describe("a clipped string stays reachable", () => {
  // .post-row-title clips with an ellipsis, so the untruncated title has to live somewhere else.
  // It does, on the row button's accessible name, which is also what a screen reader reads.
  it("keeps the whole post title on the row's accessible name", () => {
    render(<PostRow post={longPost} onView={() => {}} />);

    expect(screen.getByRole("button", { name: `Open post: ${UNBROKEN}` })).toBeInTheDocument();
  });

  // .entry-rail-placeholder clips too, and its own comment says the full string is on the
  // button's title and aria-label. That is the contract, so it is asserted rather than trusted.
  it("keeps the whole derived label on an entry tile's title and accessible name", () => {
    const entries: FieldEntryProps = { a: [field("day", COMPOUND)] };
    render(<EntryNavigator entries={entries} activeEntry="a" itemNoun="Entry" onSelect={() => {}} />);

    const tile = screen.getByRole("button", { name: `Entry 1 of 1, ${COMPOUND}` });

    expect(tile).toHaveAttribute("title", `Entry 1 of 1, ${COMPOUND}`);
  });

  // FormNavigation does NOT clip (see .form-step-name above), so the full name is expected in
  // the visible text, not only in an attribute. Asserting the visible node is what would catch
  // a future "just add nowrap" change, which would pass an attribute-only test.
  it("renders a long step name as visible text rather than an attribute only", () => {
    render(<FormNavigation formOrder={["informacionDeContacto", "pago"]} pageNumber={1} onClick={() => {}} />);

    // makeStrReadable splits on capitals, so the rendered label is spaced. Both the full-size
    // list and the mini list render it, hence getAllByText.
    expect(screen.getAllByText("Informacion De Contacto").length).toBeGreaterThan(0);
  });
});

describe("zero, one, many", () => {
  it("renders no tiles at all when a group is empty, rather than a row of dead slots", () => {
    const { container } = render(<EntryNavigator entries={{}} activeEntry="" max={7} onSelect={() => {}} />);

    expect(container.querySelectorAll(".entry-rail-tile")).toHaveLength(0);
    // Capacity is still stated, which is the whole reason the empty rail is not simply hidden.
    expect(screen.getByText("0 of 7")).toBeInTheDocument();
  });

  it("says one of one rather than a plural when a group holds a single entry", () => {
    const entries: FieldEntryProps = { a: [field("day", "Monday")] };
    render(<EntryNavigator entries={entries} activeEntry="a" itemNoun="Entry" onSelect={() => {}} />);

    expect(screen.getByRole("button", { name: "Entry 1 of 1, Monday" })).toBeInTheDocument();
  });

  it("scales to a long group without dropping or duplicating a tile", () => {
    const entries: FieldEntryProps = Array.from({ length: 24 }).reduce<FieldEntryProps>(
      (acc, _slot, index) => ({ ...acc, [`k${index}`]: [field("day", `Slot ${index + 1}`)] }),
      {}
    );
    const { container } = render(<EntryNavigator entries={entries} activeEntry="k0" onSelect={() => {}} />);

    expect(container.querySelectorAll(".entry-rail-tile")).toHaveLength(24);
  });

  // The 4.x Table put its own "No data available" in a caption inside a tr, invalid nesting that
  // spanned no column. The 2026-11 item 337 Table takes the message from the caller and puts it in
  // one cell spanning every column, so this now asserts the real node rather than bare presence.
  const tableColumns = [{ key: "reference", header: "Reference" }];
  it("tells the reader a table is empty instead of rendering a bare grid", () => {
    const { container } = render(
      <Table caption="Payouts" columns={tableColumns} rows={[]} emptyState="No data available" />
    );

    const emptyCell = screen.getByText("No data available");
    expect(emptyCell.tagName).toBe("TD");
    expect(emptyCell).toHaveAttribute("colSpan", "1");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
  });

  it("renders one row for one datum, with no filler and no divider left behind", () => {
    const { container } = render(
      <Table caption="Payouts" columns={tableColumns} rows={[{ id: "b", cells: { reference: "one" } }]} />
    );

    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
  });

  it("keeps a long table inside its own scrollport so it cannot widen the page", () => {
    const rows = Array.from({ length: 40 }, (_, index) => ({ id: `r${index}`, cells: { reference: `Row ${index + 1}` } }));
    const { container } = render(<Table caption="Payouts" columns={tableColumns} rows={rows} />);

    expect(container.querySelectorAll("tbody tr")).toHaveLength(40);
    // The wrapper is the component's job, not the consumer's. Without it a wide table stretches
    // whatever grid or flex row holds it, which is the failure vars/reset/_table.scss documents.
    expect(container.querySelector(".nxs-table-scroll")).toBeInTheDocument();
  });
});
