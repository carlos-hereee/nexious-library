import { render, screen } from "@testing-library/react";
import ErrorMessage from "@nxs-atoms/texts/ErrorMessage";
import ErrorMessages from "@nxs-molecules/errors/ErrorMessages";
import Hero from "@nxs-molecules/assets/Hero";
import IconButton from "@nxs-molecules/buttons/IconButton";
import { setDevMode } from "@nxs-utils/app/devMode";
import { resetPanelRegistry } from "@nxs-utils/app/devPanelRegistry";
import {
  formatReceived,
  buildErrorReport,
  formatReportDetail,
  formatReportWarning,
} from "@nxs-utils/app/buildErrorReport";
import { resetDevWarnings } from "@nxs-utils/app/devWarn";
import { registerIcons } from "@nxs-atoms/assets/iconRegistry";

// jest runs with NODE_ENV="test", so the env probe reports dev and the panels render by
// default. Both module-level registries are reset between tests: the dev-mode override
// would otherwise leak into every later test, and a panel left registered by one test
// would win the "first panel" election in the next.
//
// Every panel also logs its report on purpose (the console half of the dev report): one
// console.warn, then a collapsed group printed with groupCollapsed, log and groupEnd. These tests
// render bad props deliberately, so that output is expected, asserted where it matters, and
// silenced; the spies are restored after each test so no other suite loses a real warning. The
// once per mistake registry is reset too, or one test's report would silence the next test's.
let warnSpy: jest.SpyInstance;
let groupSpy: jest.SpyInstance;
let logSpy: jest.SpyInstance;
let groupEndSpy: jest.SpyInstance;
beforeEach(() => {
  warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
  groupSpy = jest.spyOn(console, "groupCollapsed").mockImplementation(() => {});
  logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  groupEndSpy = jest.spyOn(console, "groupEnd").mockImplementation(() => {});
});
afterEach(() => {
  warnSpy.mockRestore();
  groupSpy.mockRestore();
  logSpy.mockRestore();
  groupEndSpy.mockRestore();
  setDevMode(undefined);
  resetPanelRegistry();
  resetDevWarnings();
});

describe("ErrorMessage dev panel", () => {
  const heroError = { code: "missingProps", prop: "hero", value: undefined, component: "Hero" };

  // ── what the reader actually sees ──────────────────────────────────────────
  it("names the component and the prop in the headline", () => {
    render(<ErrorMessage error={heroError} />);

    expect(screen.getByRole("alert")).toHaveTextContent("<Hero> is missing the required prop hero");
  });

  it("shows the required shape so the reader does not need the docs", () => {
    render(<ErrorMessage error={heroError} />);

    expect(screen.getByText(/url\?: string; alt\?: string/)).toBeInTheDocument();
    expect(screen.getByText("AssetProps")).toBeInTheDocument();
  });

  it("shows a copy-pasteable working example and its import", () => {
    render(<ErrorMessage error={heroError} />);

    expect(screen.getByText(/<Hero hero=\{\{ url: "\/banner\.jpg"/)).toBeInTheDocument();
    expect(screen.getByText('import { Hero } from "nexious-library";')).toBeInTheDocument();
  });

  it("reports what was actually received, not the error record", () => {
    render(<ErrorMessage error={{ ...heroError, value: "/banner.jpg" }} />);

    expect(screen.getByRole("alert")).toHaveTextContent('"/banner.jpg"');
  });

  it("lists the common causes as the escape path", () => {
    render(<ErrorMessage error={heroError} />);

    expect(screen.getByText(/Hero takes an object, not a string/)).toBeInTheDocument();
  });

  it("links the component's own docs page last", () => {
    render(<ErrorMessage error={heroError} />);
    const link = screen.getByRole("link", { name: /companyuno\.com\/docs\/hero/ });

    expect(link).toHaveAttribute("href", "https://www.companyuno.com/docs/hero");
  });

  // ── the leading received/expected pair ─────────────────────────────────────
  it("puts received and expected side by side without needing a click", () => {
    render(<ErrorMessage error={{ ...heroError, value: "/banner.jpg" }} />);
    const panel = screen.getByRole("alert");

    // Both terms and both values sit outside the <details>, so they read while collapsed.
    expect(panel).toHaveTextContent("received");
    expect(panel).toHaveTextContent('"/banner.jpg"');
    expect(panel).toHaveTextContent("expected");
    expect(panel).toHaveTextContent("AssetProps");
  });

  it("resolves the spec for a nested prop path so icon.icon still gets a shape", () => {
    const report = buildErrorReport({
      code: "iconNotFound",
      prop: "icon.icon",
      value: "nope",
      component: "IconButton",
    });

    expect(report.expected?.name).toBe("icon");
    expect(report.expected?.type).toBe("IconProps");
  });

  it("never repeats the failing prop in the 'also required' list", () => {
    const report = buildErrorReport({ code: "missingProps", prop: "menu", value: undefined, component: "Header" });

    expect(report.expected?.name).toBe("menu");
    expect(report.props.map((p) => p.name)).toEqual(["updateMenu"]);
  });

  it("degrades to the docs home for a component with no spec yet", () => {
    render(<ErrorMessage error={{ code: "missingProps", prop: "thing", value: undefined, component: "NotSpecced" }} />);

    expect(screen.getByText(/no inline guide yet/)).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "https://www.companyuno.com/docs");
  });

  it("appends a runtime hint when one is supplied", () => {
    render(<ErrorMessage error={{ ...heroError, hint: "Registered keys: check, close." }} />);

    expect(screen.getByText("Registered keys: check, close.")).toBeInTheDocument();
  });

  // ── the production gate ────────────────────────────────────────────────────
  it("renders nothing when the isDev prop is false", () => {
    const { container } = render(<ErrorMessage error={heroError} isDev={false} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when setDevMode(false) was called at boot", () => {
    setDevMode(false);
    const { container } = render(<ErrorMessage error={heroError} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("lets the isDev prop override setDevMode in both directions", () => {
    setDevMode(false);
    render(<ErrorMessage error={heroError} isDev />);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    setDevMode(true);
    const { container } = render(<ErrorMessage error={heroError} isDev={false} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("ErrorMessages list", () => {
  const errors = [
    { prop: "menu", code: "missingProps", name: "menu", value: undefined },
    { prop: "updateMenu", code: "missingProps", name: "updateMenu", value: undefined },
  ];

  it("renders one panel per error, each naming the component", () => {
    render(<ErrorMessages errors={errors} component="Header" />);
    const panels = screen.getAllByRole("alert");

    expect(panels).toHaveLength(2);
    expect(panels[0]).toHaveTextContent("<Header> is missing the required prop menu");
    expect(panels[1]).toHaveTextContent("<Header> is missing the required prop updateMenu");
  });

  it("forwards isDev to every panel", () => {
    const { container } = render(<ErrorMessages errors={errors} component="Header" isDev={false} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("preserves an error's own code instead of forcing missingProps", () => {
    render(<ErrorMessages errors={[{ ...errors[0], code: "iconNotFound" }]} component="Header" />);

    expect(screen.getByRole("alert")).toHaveTextContent("menu undefined is not a registered icon key");
  });

  // ── first open, rest collapsed ─────────────────────────────────────────────
  it("expands only the first panel on the page", () => {
    render(<ErrorMessages errors={errors} component="Header" />);
    const details = document.querySelectorAll("details.nxs-dev-error-details");

    expect(details).toHaveLength(2);
    expect(details[0]).toHaveAttribute("open");
    expect(details[1]).not.toHaveAttribute("open");
  });

  it("still shows every panel's headline and diagnosis while collapsed", () => {
    render(<ErrorMessages errors={errors} component="Header" />);
    const collapsed = screen.getAllByRole("alert")[1];

    // A collapsed panel is not a silent one: the reader still gets the whole two-line
    // diagnosis, which is the point of leading with received/expected.
    expect(collapsed).toHaveTextContent("<Header> is missing the required prop updateMenu");
    expect(collapsed).toHaveTextContent("received");
    expect(collapsed).toHaveTextContent("undefined");
  });

  it("re-elects a first panel after the previous one unmounts", () => {
    const { unmount } = render(<ErrorMessages errors={errors} component="Header" />);
    unmount();
    render(<ErrorMessages errors={[errors[1]]} component="Header" />);

    expect(document.querySelector("details.nxs-dev-error-details")).toHaveAttribute("open");
  });
});

describe("components route their own failures through the panel", () => {
  it("Hero names itself when hero is missing", () => {
    // @ts-expect-error deliberately omitting the required prop, which is the case under test
    render(<Hero />);

    expect(screen.getByRole("alert")).toHaveTextContent("<Hero> is missing the required prop hero");
  });

  it("IconButton reports the failed key and lists the registered ones", () => {
    render(<IconButton icon={{ icon: "definitely-not-registered" }} />);
    const panel = screen.getByRole("alert");

    expect(panel).toHaveTextContent('<IconButton> icon.icon "definitely-not-registered" is not a registered icon key');
    expect(panel).toHaveTextContent(/Registered keys:/);
  });

  it("IconButton no longer leaks a bare paragraph past the dev gate", () => {
    // The old code rendered <p>Double check icon prop</p> unconditionally, so this string
    // reached production users. It must now be gated like every other diagnostic.
    // (IconButtonProps.icon is optional, so omitting it is a compile-clean runtime mistake,
    // which is exactly the case the panel exists to catch.)
    const { container } = render(<IconButton isDev={false} />);

    expect(container).toBeEmptyDOMElement();
  });
});

describe("formatReceived", () => {
  it("distinguishes the empty values that all read as 'nothing'", () => {
    expect(formatReceived(undefined)).toBe("undefined");
    expect(formatReceived(null)).toBe("null");
    expect(formatReceived("")).toBe('"" (empty string)');
    expect(formatReceived([])).toBe("[] (empty array)");
    expect(formatReceived({})).toBe("{} (empty object)");
  });

  it("never throws on a circular value", () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;

    expect(() => formatReceived(circular)).not.toThrow();
    expect(formatReceived(circular)).toMatch(/could not be serialized/);
  });

  it("truncates a very large value rather than flooding the panel", () => {
    const big = { note: "x".repeat(500) };

    expect(formatReceived(big).length).toBeLessThan(250);
  });
});

describe("buildErrorReport", () => {
  it("reads a code whose template names its own prop as one sentence", () => {
    const report = buildErrorReport({
      code: "missingInitialValues",
      prop: "initialValues",
      value: undefined,
      component: "Form",
    });

    expect(report.headline).toBe("<Form> is missing initialValues, so it has no fields to build");
  });

  it("matches a spec despite call-site casing drift", () => {
    expect(buildErrorReport({ code: "missingProps", prop: "menu", value: undefined, component: "header" }).hasSpec).toBe(
      true
    );
  });

  it("stays useful when no component name was passed at all", () => {
    const report = buildErrorReport({ code: "missingProps", prop: "data", value: undefined });

    expect(report.headline).toBe("A nexious-library component is missing the required prop data");
    expect(report.hasSpec).toBe(false);
  });
});

describe("buildErrorReport headlines", () => {
  it("names the failed icon key in quotes instead of ending on the prop path", () => {
    const report = buildErrorReport({ code: "iconNotFound", prop: "icon.icon", value: "chek", component: "IconButton" });

    expect(report.headline).toBe('<IconButton> icon.icon "chek" is not a registered icon key');
  });

  it("gives an unknown code a sentence instead of printing the raw code", () => {
    const report = buildErrorReport({ code: "missingPropz", prop: "data", value: undefined, component: "Hero" });

    expect(report.headline).toBe("<Hero> has an invalid value for the prop data");
    expect(report.headline).not.toContain("missingPropz");
  });
});

describe("the console half of the report", () => {
  const heroError = { code: "missingProps", prop: "hero", value: undefined, component: "Hero" };

  it("warns the diagnosis once, then opens a collapsed group with the detail", () => {
    render(<ErrorMessage error={heroError} />);

    expect(warnSpy).toHaveBeenCalledTimes(1);
    const warning = warnSpy.mock.calls[0][0] as string;
    expect(warning.startsWith("[nexious-library] <Hero> is missing the required prop hero")).toBe(true);
    expect(warning).toContain("received   undefined");
    expect(warning).toContain("expected   AssetProps");
    expect(warning).toContain("shape      {");
    expect(warning).toContain("Docs: https://www.companyuno.com/docs/hero");
    expect(groupSpy).toHaveBeenCalledWith("How Hero works");
    expect(logSpy.mock.calls[0][0]).toContain("Working example:");
    expect(groupEndSpy).toHaveBeenCalledTimes(1);
  });

  it("prints one report for many panels with the same mistake, and still renders every panel", () => {
    render(
      <>
        <ErrorMessage error={heroError} />
        <ErrorMessage error={heroError} />
        <ErrorMessage error={heroError} />
      </>
    );

    expect(screen.getAllByRole("alert")).toHaveLength(3);
    expect(warnSpy).toHaveBeenCalledTimes(1);
  });

  it("prints again for a different received value", () => {
    render(
      <>
        <ErrorMessage error={heroError} />
        <ErrorMessage error={{ ...heroError, value: "/banner.jpg" }} />
      </>
    );

    expect(warnSpy).toHaveBeenCalledTimes(2);
  });

  it("prints a new mistake from the same panel after a re-render", () => {
    const { rerender } = render(<ErrorMessage error={heroError} />);
    rerender(<ErrorMessage error={{ ...heroError, value: "/banner.jpg" }} />);

    expect(warnSpy).toHaveBeenCalledTimes(2);
  });

  it("prints nothing when the panel is off", () => {
    render(<ErrorMessage error={heroError} isDev={false} />);
    setDevMode(false);
    render(<ErrorMessage error={{ ...heroError, value: "x" }} />);

    expect(warnSpy).not.toHaveBeenCalled();
    expect(groupSpy).not.toHaveBeenCalled();
  });

  it("keeps a function type and its example shape on separate lines", () => {
    const warning = formatReportWarning(
      buildErrorReport({ code: "missingProps", prop: "updateMenu", value: undefined, component: "Header" })
    );

    expect(warning).toContain("expected   (e: MenuProp) => void\n  shape      (entry) => navigate(entry.link)");
  });

  it("has no detail group for a component with no spec and no hint", () => {
    const report = buildErrorReport({ code: "missingProps", prop: "thing", value: undefined, component: "NotSpecced" });

    expect(formatReportDetail(report)).toBe("");
  });
});

describe("the registered icon key hint", () => {
  const hintOf = () => screen.getByRole("alert").textContent || "";

  it("leaves out the internal digit keys and lists the rest alphabetically", () => {
    render(<IconButton icon={{ icon: "definitely-not-registered" }} />);
    const listed = hintOf().split("Registered keys: ")[1].split(/, and \d+ more|\./)[0].split(", ");

    expect(listed[0]).not.toMatch(/^\d$/);
    expect(listed).toEqual([...listed].sort((a, b) => a.localeCompare(b)));
    expect(hintOf()).not.toContain("Did you mean");
  });

  it("suggests the nearest key for a typo", () => {
    render(<IconButton icon={{ icon: "chek" }} />);

    expect(hintOf()).toContain('Did you mean "check"?');
  });

  it("suggests the key a different casing meant", () => {
    render(<IconButton icon={{ icon: "CLOSE" }} />);

    expect(hintOf()).toContain('Did you mean "close"?');
  });

  it("puts a consumer key into the same sorted list", () => {
    registerIcons({ aardvark: () => null });
    render(<IconButton icon={{ icon: "zzz-unknown" }} />);

    expect(hintOf()).toContain("Registered keys: aardvark,");
  });
});
