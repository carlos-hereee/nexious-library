import messages from "@nxs-utils/data/messages.json";
import { getComponentSpec, getDocsUrl } from "@nxs-utils/data/componentSpecs";
import type { ErrorProp, SpecProp } from "nxs-errors";

// ONE report, TWO surfaces. The dev panel and the console warning render from this same
// object so they can never describe the same mistake differently (CLAUDE.md rule 17).
// The console copy matters as much as the panel: a component that bails early may paint
// almost nothing on screen, and the console is then the only place the reader looks.
// It does NOT print anything itself; ErrorMessage logs it once per mistake through
// claimDevReport (utils/app/devWarn.ts).
export type ErrorReport = {
  componentName: string;
  prop: string;
  headline: string;
  /** Identifies one mistake (component, prop, code, received) so the console reports it once. */
  dedupeKey: string;
  summary?: string;
  importStatement?: string;
  /** The spec for the prop that FAILED. Rendered as the always-visible "expected" line. */
  expected?: SpecProp;
  /** Other required props, shown only inside the collapsible detail. Never includes `expected`. */
  props: SpecProp[];
  example?: string;
  fixes: string[];
  hint?: string;
  received: string;
  docsUrl: string;
  hasSpec: boolean;
};

// An unknown code gets a plain sentence instead of the raw code string, which read as a
// broken template ("<X> missingPropz: data") rather than as a diagnosis.
const UNKNOWN_CODE_TEMPLATE = "has an invalid value for the prop {prop}";

/**
 * Render any received value as a short, readable literal. Never throws: a prop that
 * failed validation is exactly the kind of value likely to be circular or exotic, and a
 * diagnostic that crashes while reporting a crash is useless.
 */
export const formatReceived = (value: unknown): string => {
  if (value === undefined) return "undefined";
  if (value === null) return "null";
  if (typeof value === "string") return value.length ? `"${value}"` : '"" (empty string)';
  if (typeof value === "function") return "a function";
  if (Array.isArray(value) && value.length === 0) return "[] (empty array)";
  try {
    const json = JSON.stringify(value);
    if (json === "{}") return "{} (empty object)";
    // Truncate so one malformed prop cannot flood the panel or the console.
    return json.length > 240 ? `${json.slice(0, 240)}…` : json;
  } catch {
    return `a ${typeof value} that could not be serialized`;
  }
};

/** Fill a messages.json template. `{value}` is the received value, formatted as the panel shows it. */
const fillTemplate = (template: string, prop: string, received: string): string =>
  template.replace(/\{prop\}/g, prop).replace(/\{value\}/g, received);

export const buildErrorReport = (error: ErrorProp): ErrorReport => {
  const spec = getComponentSpec(error.component);
  const template = (messages as Record<string, string>)[error.code] || UNKNOWN_CODE_TEMPLATE;
  // Prefer the real component name; fall back to the raw string the caller passed so the
  // reader still gets a hint, and only then to a generic noun. The old implementation
  // printed the PROP name in angle brackets here, which named a thing that does not exist.
  const componentName = error.component ? error.component : "This component";
  const label = error.component ? `<${error.component}>` : "A nexious-library component";
  const received = formatReceived(error.value);

  // Each code is a whole sentence naming the prop, and the received value where that is the
  // point (an unknown icon key), so the headline alone says what failed on what.
  const headline = `${label} ${fillTemplate(template, error.prop, received)}`;

  // The failing prop leads, as the "expected" half of the received/expected pair; everything
  // else required is supporting detail. Nested props report as "icon.icon", so match on the
  // last segment too or IconButton's real failure would find no spec and lose its shape line.
  const leafProp = error.prop.split(".").pop();
  const expected = spec?.props.find((p) => p.name === error.prop || p.name === leafProp);
  const specProps = spec ? spec.props.filter((p) => p.required && p !== expected) : [];

  return {
    componentName,
    prop: error.prop,
    headline,
    dedupeKey: `${componentName}|${error.prop}|${error.code}|${received}`,
    summary: spec?.summary,
    importStatement: spec?.importStatement,
    expected,
    props: specProps,
    example: spec?.example,
    fixes: spec?.fixes || [],
    hint: error.hint,
    received,
    docsUrl: getDocsUrl(error.component),
    hasSpec: !!spec,
  };
};

/**
 * The leading half of the report as console.warn text: the headline, then the same
 * received / expected pair the panel shows before any click, then the docs link. The shape sits
 * on its own line so a function type and its example never read as one type.
 */
export const formatReportWarning = (report: ErrorReport): string => {
  const lines: string[] = [`[nexious-library] ${report.headline}`];
  lines.push(`  received   ${report.received}`);
  if (report.expected) {
    lines.push(`  expected   ${report.expected.type}`);
    if (report.expected.shape) lines.push(`  shape      ${report.expected.shape}`);
  }
  lines.push(`  Docs: ${report.docsUrl}`);
  return lines.join("\n");
};

/** Title of the collapsed console group that holds formatReportDetail. */
export const formatReportDetailTitle = (report: ErrorReport): string => `How ${report.componentName} works`;

/**
 * The teaching half of the report, for a collapsed console group: what the failing prop is for,
 * how the component works, the other required props, a working call, the runtime hint and the
 * common causes. Empty when the component has no spec and no hint, so no empty group prints.
 */
export const formatReportDetail = (report: ErrorReport): string => {
  const sections: string[][] = [];
  if (report.expected) sections.push([report.expected.description]);
  if (report.summary) sections.push([report.summary]);
  if (report.props.length) {
    const block = ["Also required:"];
    report.props.forEach((p) => {
      block.push(`  ${p.name}: ${p.type}`);
      if (p.shape) block.push(`    shape  ${p.shape}`);
      block.push(`    ${p.description}`);
    });
    sections.push(block);
  }
  if (report.example) {
    const block = ["Working example:"];
    if (report.importStatement) block.push(`  ${report.importStatement}`);
    block.push(report.example.replace(/^/gm, "  "));
    sections.push(block);
  }
  if (report.hint) sections.push([report.hint]);
  if (report.fixes.length) sections.push(["Common causes:", ...report.fixes.map((fix) => `  • ${fix}`)]);
  return sections.map((block) => block.join("\n")).join("\n\n");
};
