import { resolveDevMode } from "@nxs-utils/app/devMode";

// ── Dev warnings, once per mistake ───────────────────────────────────────────
// WHAT: the one place the library prints a developer warning to the console. The dev panel's
// report (ErrorMessage) and every one line misuse message (FieldDate, Form, ButtonCancel, ...)
// go through claimDevReport, so one mistake prints once per page load however many component
// instances repeat it and however often they re-render.
// WHY MODULE LEVEL: the dedupe has to span instances. A ref per instance printed twenty
// identical reports for twenty IconButtons with the same bad key. A page reload clears it,
// and resetDevWarnings exists so one test's warning cannot silence the next test's.
// RENDER BODIES: devWarn may be called during render. The dedupe makes it idempotent across
// re-renders and StrictMode's double render, so a component that bails early (and so has no
// later effect to warn from) can still report why.
// It deliberately does NOT decide what a component renders, and it prints nothing unless
// resolveDevMode says development, so a production build stays silent.

const reportedKeys = new Set<string>();

/** True the first time a key is seen this page load, false after. Internal: not exported from any barrel. */
export const claimDevReport = (key: string): boolean => {
  if (reportedKeys.has(key)) return false;
  reportedKeys.add(key);
  return true;
};

type DevWarnOptions = {
  /** The calling component's `isDev` prop, when it has one. See resolveDevMode. */
  isDev?: boolean;
  /** Dedupe key. Defaults to the component plus the message, so a different message prints again. */
  key?: string;
};

/**
 * Print `[nexious-library] <Component> message` once, in development only. The message should
 * say what was attempted, on what, and what the component did instead (root CLAUDE.md rule 22).
 */
export const devWarn = (component: string, message: string, options?: DevWarnOptions): void => {
  if (!resolveDevMode(options?.isDev)) return;
  const key = options?.key ?? `${component}|${message}`;
  if (!claimDevReport(key)) return;
  // eslint-disable-next-line no-console
  console.warn(`[nexious-library] <${component}> ${message}`);
};

/** Test-only reset, like resetPanelRegistry, so warnings claimed by one test cannot hide another's. */
export const resetDevWarnings = (): void => {
  reportedKeys.clear();
};
