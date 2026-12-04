import { claimDevReport, devWarn, resetDevWarnings } from "@nxs-utils/app/devWarn";
import { setDevMode } from "@nxs-utils/app/devMode";

// devWarn is the library's one line developer warning: dev only, prefixed, and printed once per
// mistake however often a component re-renders.

let warnSpy: jest.SpyInstance;
beforeEach(() => {
  warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  warnSpy.mockRestore();
  setDevMode(undefined);
  resetDevWarnings();
});

describe("devWarn", () => {
  it("prefixes the library and names the component", () => {
    devWarn("FieldDate", "has no onChange.");

    expect(warnSpy).toHaveBeenCalledWith("[nexious-library] <FieldDate> has no onChange.");
  });

  it("prints the same message once", () => {
    devWarn("FieldDate", "has no onChange.");
    devWarn("FieldDate", "has no onChange.");

    expect(warnSpy).toHaveBeenCalledTimes(1);
  });

  it("prints a different message again", () => {
    devWarn("FieldDate", 'field "a" has no onChange.');
    devWarn("FieldDate", 'field "b" has no onChange.');

    expect(warnSpy).toHaveBeenCalledTimes(2);
  });

  it("dedupes on a custom key when one is given", () => {
    devWarn("CopyButton", "first wording", { key: "clipboard" });
    devWarn("CopyButton", "second wording", { key: "clipboard" });

    expect(warnSpy).toHaveBeenCalledTimes(1);
  });

  it("prints nothing when setDevMode(false) was called", () => {
    setDevMode(false);
    devWarn("Form", "has no onSubmit.");

    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("prints nothing when the component's isDev is false", () => {
    devWarn("Form", "has no onSubmit.", { isDev: false });

    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("does not spend the key while silenced, so dev mode later still reports it", () => {
    devWarn("Form", "has no onSubmit.", { isDev: false });
    devWarn("Form", "has no onSubmit.");

    expect(warnSpy).toHaveBeenCalledTimes(1);
  });
});

describe("claimDevReport", () => {
  it("is true the first time a key is seen and false after, until reset", () => {
    expect(claimDevReport("Hero|hero")).toBe(true);
    expect(claimDevReport("Hero|hero")).toBe(false);
    resetDevWarnings();
    expect(claimDevReport("Hero|hero")).toBe(true);
  });
});
