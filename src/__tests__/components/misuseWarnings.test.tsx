import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import ButtonCancel from "@nxs-atoms/buttons/ButtonCancel";
import CopyButton from "@nxs-molecules/buttons/CopyButton";
import FormField from "@nxs-molecules/forms/FormField";
import Form from "@nxs-template/Form";
import CountDown from "@nxs-organism/timer/CountDown";
import { resetDevWarnings } from "@nxs-utils/app/devWarn";
import { setDevMode } from "@nxs-utils/app/devMode";
import { resetPanelRegistry } from "@nxs-utils/app/devPanelRegistry";
import type { AddEntryProps } from "nxs-form";

// Developer misuse that does not replace a component reports through devWarn: one
// `[nexious-library] <Component> ...` console.warn naming what was attempted and what the
// component did instead, in development only, once per mistake, and never a throw
// (2026-12 item 428). Every case silences the console it expects and asserts on it.

let warnSpy: jest.SpyInstance;
let errorSpy: jest.SpyInstance;
let groupSpy: jest.SpyInstance;
let logSpy: jest.SpyInstance;
let groupEndSpy: jest.SpyInstance;
beforeEach(() => {
  warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
  errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  groupSpy = jest.spyOn(console, "groupCollapsed").mockImplementation(() => {});
  logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  groupEndSpy = jest.spyOn(console, "groupEnd").mockImplementation(() => {});
});
afterEach(() => {
  // No misuse path may fall back to console.error any more.
  expect(errorSpy).not.toHaveBeenCalled();
  warnSpy.mockRestore();
  errorSpy.mockRestore();
  groupSpy.mockRestore();
  logSpy.mockRestore();
  groupEndSpy.mockRestore();
  setDevMode(undefined);
  resetDevWarnings();
  resetPanelRegistry();
});

const warnings = () => warnSpy.mock.calls.map((call) => String(call[0]));

describe("ButtonCancel without its handlers", () => {
  it("does not throw when the dialog toggle has no onClick, and warns once", () => {
    render(<ButtonCancel label="Discard" confirmSubmit />);
    fireEvent.click(screen.getByRole("button", { name: /discard/i }));
    const toggle = screen.getByRole("button", { name: /do not show again/i });

    expect(() => fireEvent.click(toggle)).not.toThrow();
    fireEvent.click(toggle);
    expect(warnings()).toEqual([
      '[nexious-library] <ButtonCancel> toggled "Do not show again" with no onClick, so nothing ran. With confirmSubmit set, the toggle in the dialog calls onClick.',
    ]);
  });

  it("closes the dialog without throwing when the confirm has no onSubmit", () => {
    render(<ButtonCancel label="Discard" confirmSubmit onClick={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /discard/i }));

    expect(() => fireEvent.click(screen.getByRole("button", { name: /discard/i }))).not.toThrow();
    expect(screen.queryByRole("button", { name: /do not show again/i })).not.toBeInTheDocument();
    expect(warnings()).toEqual([
      "[nexious-library] <ButtonCancel> confirmed its dialog with no onSubmit, so the dialog closed and nothing ran. With confirmSubmit set, the confirm button calls onSubmit.",
    ]);
  });
});

describe("CopyButton when the clipboard fails", () => {
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  const setClipboard = (value: unknown) =>
    Object.defineProperty(navigator, "clipboard", { value, configurable: true, writable: true });
  afterEach(() => {
    if (original) Object.defineProperty(navigator, "clipboard", original);
    else delete (navigator as { clipboard?: unknown }).clipboard;
  });

  it("names the missing secure context", async () => {
    setClipboard(undefined);
    render(<CopyButton data="https://example.com" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /copy link/i }));
    });

    expect(warnings()).toEqual([
      "[nexious-library] <CopyButton> could not copy: navigator.clipboard is undefined on this page. The Clipboard API needs a secure context (HTTPS or localhost).",
    ]);
  });

  it("names the error the browser refused the write with", async () => {
    const refusal = new Error("Write permission denied.");
    refusal.name = "NotAllowedError";
    setClipboard({ writeText: jest.fn().mockRejectedValue(refusal) });
    render(<CopyButton data="https://example.com" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /copy link/i }));
    });

    expect(warnings()).toEqual([
      "[nexious-library] <CopyButton> could not copy: the browser refused the clipboard write (NotAllowedError).",
    ]);
  });

  it("prints nothing in production", async () => {
    setDevMode(false);
    setClipboard(undefined);
    render(<CopyButton data="https://example.com" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /copy link/i }));
    });

    expect(warnSpy).not.toHaveBeenCalled();
  });
});

describe("Form submitted with no onSubmit", () => {
  it("names the form and says the values were dropped", async () => {
    const { container } = render(<Form formId="signup" initialValues={{ title: "Hello" }} labels={{ title: "Title" }} />);
    fireEvent.submit(container.querySelector("form") as HTMLFormElement);

    await waitFor(() =>
      expect(warnings()).toEqual([
        '[nexious-library] <Form> form "signup" passed validation with no onSubmit, so the values were dropped. Pass onSubmit={(values) => ...}.',
      ])
    );
  });
});

describe("FormField entry group misconfigured", () => {
  const entry: AddEntryProps = {
    additionLabel: "Add another",
    removalLabel: "Remove",
    groupName: "hours",
    initialValues: { day: "" },
    types: { day: "text" },
    fieldHeading: {},
    labels: { day: "Day" },
    onMultiply: { additionLabel: "Add another", name: "hours", removalLabel: "Remove" },
  };
  const baseProps = {
    name: "hasHours",
    type: "checkbox",
    value: true,
    placeholder: "",
    label: "Set hours",
    fieldId: "hasHours",
    isEntry: true,
    entry,
    confirmRemoval: false,
    handleChange: () => {},
    setActiveEntry: () => {},
    onMultiplyClick: () => {},
    onRemovalClick: () => {},
    setConfirmRemovals: () => {},
  };

  it("warns once when there is no activeEntry", () => {
    const { rerender } = render(<FormField {...baseProps} entries={{ "hours-1": [] }} />);
    rerender(<FormField {...baseProps} entries={{ "hours-1": [] }} />);

    expect(warnings()).toEqual([
      '[nexious-library] <FormField> entry field "hasHours" has no activeEntry, so it shows a loading state until one is set. Form passes activeEntry for entry and multiply groups.',
    ]);
  });

  it("warns when the active entry has no groupName", () => {
    const slot = [{ value: "", name: "day", placeholder: "", type: "text", label: "Day", fieldId: "hours-1-day" }];
    render(<FormField {...baseProps} entries={{ "hours-1": slot }} activeEntry="hours-1" />);

    expect(warnings()).toEqual([
      '[nexious-library] <FormField> entry group "hours-1" has no groupName on its first entry, so the group cannot render and shows a loading state.',
    ]);
  });
});

describe("CountDown with no targetDate", () => {
  it("renders the dev panel instead of a heading end users can read", () => {
    render(<CountDown heading="Launch in" />);

    expect(screen.getByRole("alert")).toHaveTextContent("<CountDown> is missing the required prop targetDate");
    expect(screen.queryByText("TARGET DATE NOT SET")).not.toBeInTheDocument();
  });

  it("renders nothing when isDev is false", () => {
    const { container } = render(<CountDown heading="Launch in" isDev={false} />);

    expect(container).toBeEmptyDOMElement();
  });
});
