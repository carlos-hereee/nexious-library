import type { FC } from "react";
import type { SizeProp, NumSize } from "nxs-button";
import { builtinIcons } from "./builtinIcons";

// Render-time props the library passes to every icon. A registered icon is just a
// component that accepts these and returns whatever it likes (SVG, <img>, emoji, an
// <FontAwesomeIcon>). size accepts BOTH library unions because IconProps.size is
// `SizeProp | NumSize`; built-ins fall back to 1em for an unknown token. label is
// carried through for a11y (the current Icon accepts a `label` prop).
export interface IconRenderProps {
  size?: SizeProp | NumSize;
  spin?: "spin" | "pulse" | false;
  color?: string; // defaults to currentColor when unset
  className?: string; // library-built class string, rendered as-is
  label?: string; // optional accessible name
}
export type IconComponent = FC<IconRenderProps>;
export type IconRegistry = Record<string, IconComponent>;

// Module-level registry seeded with the built-in defaults so library components render
// standalone with no consumer setup. Matches the library's existing global side-effect
// style (the old Assets.tsx `library.add`), no provider to mount. A consumer calls
// registerIcons once at boot to override/extend by key.
let registry: IconRegistry = { ...builtinIcons };

/** Merge icons into the registry; consumer keys override built-ins. Call once at app boot. */
export function registerIcons(icons: IconRegistry): void {
  registry = { ...registry, ...icons };
}
export function getIconRenderer(key: string): IconComponent | undefined {
  return registry[key];
}
/** The keys currently registered. Useful for a dev "missing icon" audit. */
export function getRegisteredIconKeys(): string[] {
  return Object.keys(registry);
}

// How many registered keys a hint lists. A consumer registering a full icon set would otherwise
// paste hundreds of keys into one panel line.
const HINT_KEY_LIMIT = 40;
// The farthest a registered key may be from the failed one and still be suggested. Two edits
// catch a typo or a dropped letter ("chek", "chevonDown"); more suggests unrelated keys.
const SUGGESTION_MAX_DISTANCE = 2;
// The single digit keys are internal glyphs IconButton's isNum mode renders one character at a
// time (builtinIcons.tsx, digitEntries). No one types them as an icon key, and JavaScript lists
// integer like keys FIRST, so leaving them in made every hint open with "0, 1, 2".
const INTERNAL_DIGIT_KEY = /^\d$/;

/** Levenshtein distance, the number of single character edits between two keys. */
const editDistance = (from: string, to: string): number => {
  let previous = Array.from({ length: to.length + 1 }, (_, index) => index);
  for (let row = 1; row <= from.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= to.length; column += 1) {
      const substitution = from[row - 1] === to[column - 1] ? 0 : 1;
      current[column] = Math.min(previous[column] + 1, current[column - 1] + 1, previous[column - 1] + substitution);
    }
    previous = current;
  }
  return previous[to.length];
};

/**
 * The registered key the reader most likely meant: a case-insensitive exact match first, then
 * the nearest key within SUGGESTION_MAX_DISTANCE edits (and nearer than the key is long, so a
 * two letter key does not "match" everything). Ties go to the alphabetically first key.
 */
const closestKey = (failedKey: string, keys: string[]): string | undefined => {
  const lowered = failedKey.toLowerCase();
  const caseMatch = keys.find((key) => key.toLowerCase() === lowered);
  if (caseMatch) return caseMatch;
  let best: string | undefined;
  let bestDistance = Infinity;
  keys.forEach((key) => {
    const distance = editDistance(lowered, key.toLowerCase());
    if (distance <= SUGGESTION_MAX_DISTANCE && distance < failedKey.length && distance < bestDistance) {
      best = key;
      bestDistance = distance;
    }
  });
  return best;
};

/**
 * One sentence naming the keys that WOULD have worked, for the dev-mode error panels.
 * Lives here (not in the static component specs) because the registry is filled at runtime
 * by the consumer, so only this module knows the answer. Icon and IconButton both render
 * it, so it is written once here rather than duplicated at each call site.
 * @param failedKey the key that did not resolve; when given, the hint leads with the closest match
 */
export function registeredKeysHint(failedKey?: string): string {
  const keys = getRegisteredIconKeys()
    .filter((key) => !INTERNAL_DIGIT_KEY.test(key))
    .sort((a, b) => a.localeCompare(b));
  if (!keys.length) {
    return "No named icons are registered. Call registerIcons(icons) once at app boot, or registerFontawesomeIcons() from nexious-library/fontawesome-icons.";
  }
  const suggestion = failedKey ? closestKey(failedKey, keys) : undefined;
  const lead = suggestion ? `Did you mean "${suggestion}"? ` : "";
  const shown = keys.slice(0, HINT_KEY_LIMIT).join(", ");
  const rest = keys.length > HINT_KEY_LIMIT ? `, and ${keys.length - HINT_KEY_LIMIT} more` : "";
  return `${lead}Registered keys: ${shown}${rest}.`;
}

// The keys the library's OWN components render. A consumer supplying a fully custom set
// must cover these for the library to render without error icons (story-only keys such
// as cog/bell/edit are not required for the components themselves to function).
export const LIBRARY_REQUIRED_ICON_KEYS = [
  "first",
  "left",
  "right",
  "last",
  "close",
  "heart",
  "comment",
  "spinner",
  "refresh",
  "loading",
  "cancel",
  "thinking",
  "submit",
  "hint",
  "leftArrow",
  "dot",
  "star",
  "home",
  "palette",
  "chevronDown",
  "checkMark",
  "arrowUp",
  "arrowDown",
] as const;
export type LibraryIconKey = (typeof LIBRARY_REQUIRED_ICON_KEYS)[number];
