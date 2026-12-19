import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import PaginateForm from "@nxs-template/PaginateForm";
import { resetDevWarnings } from "@nxs-utils/app/devWarn";
import { resetPanelRegistry } from "@nxs-utils/app/devPanelRegistry";

// PaginateForm reads `paginate[page]` on its first render. Before 2026-12 item 428 the required
// prop check arrived one render late, so a missing paginate crashed with a bare TypeError and
// the dev panel written for exactly this mistake never showed.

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
  resetDevWarnings();
  resetPanelRegistry();
});

describe("PaginateForm without pages", () => {
  it("shows its dev panel when paginate is missing", () => {
    // @ts-expect-error deliberately omitting the required prop, which is the case under test
    expect(() => render(<PaginateForm />)).not.toThrow();

    expect(screen.getByRole("alert")).toHaveTextContent("<PaginateForm> is missing the required prop paginate");
  });

  it("shows its dev panel when paginate is empty", () => {
    expect(() => render(<PaginateForm paginate={[]} />)).not.toThrow();

    expect(screen.getByRole("alert")).toHaveTextContent("<PaginateForm> is missing the required prop paginate");
  });
});
