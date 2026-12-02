// Required markers (2026-11 item 326 Phase 1): a field named in Form's schema.required shows its
// marker and carries aria-required BEFORE any submit, an optional field shows neither, the marker
// never leaks into a repeating group's slots, and the failed submit error still appears as it did.
import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import type { FormFieldProps, FormProps } from "nxs-form";
import Field from "@nxs-molecules/forms/Field";
import InputCheckbox from "@nxs-atoms/forms/InputCheckbox";
import Form from "../../components/template/Form";

const formProps = (over: Partial<FormProps> = {}): FormProps =>
  ({
    initialValues: { title: "", subtitle: "", hasItems: true },
    labels: { title: "Title", subtitle: "Subtitle", hasItems: "Has items" },
    types: { title: "text", subtitle: "text", hasItems: "checkbox" },
    placeholders: {},
    schema: { required: ["title", "question"] },
    addEntry: {
      hasItems: {
        groupName: "items",
        initialValues: { question: "" },
        labels: { question: "Question" },
        types: { question: "text" },
        placeholders: {},
        canMultiply: true,
        canRemove: true,
        max: 5,
        additionLabel: "Another",
        removalLabel: "Remove",
      },
    },
    entries: { items: [{ question: "" }] },
    onSubmit: jest.fn(),
    ...over,
  }) as unknown as FormProps;

const byName = (container: HTMLElement, name: string) => {
  const input = container.querySelector<HTMLInputElement>(`input[name="${name}"]`);
  if (!input) throw new Error(`No input named ${name} rendered`);
  return input;
};

const labelOf = (control: HTMLElement) => document.querySelector(`label[for="${control.id}"]`);

describe("Form required markers before any submit", () => {
  it("marks a required field and leaves an optional field alone", () => {
    const { container } = render(<Form {...formProps()} />);
    const title = byName(container, "title");
    const subtitle = byName(container, "subtitle");

    expect(title).toHaveAttribute("aria-required", "true");
    expect(labelOf(title)?.querySelector(".label-required")).toHaveAttribute("aria-hidden", "true");
    expect(labelOf(title)?.querySelector(".sr-only")).toHaveTextContent("required");
    expect(screen.getByRole("textbox", { name: "Title required" })).toBe(title);
    // No error is drawn yet: the marker is the only required cue before a submit.
    expect(container.querySelector(".field-error")).not.toBeInTheDocument();

    expect(subtitle).not.toHaveAttribute("aria-required");
    expect(labelOf(subtitle)?.querySelector(".label-required")).not.toBeInTheDocument();
    expect(labelOf(subtitle)).not.toHaveAttribute("id");
  });

  it("never sets the native required attribute, so the library's own validation runs", () => {
    const { container } = render(<Form {...formProps()} />);
    expect(container.querySelector("[required]")).not.toBeInTheDocument();
  });

  it("leaves a repeating group's slot unmarked even when its name is in schema.required", () => {
    // Required validation reads a seeded copy of the card, never its live value, so a slot marker
    // would promise a check the reader cannot satisfy.
    const { container } = render(<Form {...formProps()} />);
    const question = byName(container, "question");
    expect(question).not.toHaveAttribute("aria-required");
    expect(labelOf(question)?.querySelector(".label-required")).not.toBeInTheDocument();
  });

  it("reads the word from fieldWords.required", () => {
    render(<Form {...formProps({ fieldWords: { required: "obligatorio" } })} />);
    expect(screen.getByRole("textbox", { name: "Title obligatorio" })).toBeInTheDocument();
  });

  it("still shows the **Required error on a failed submit", () => {
    // jsdom has no layout, and Form scrolls to the first error on a failed submit.
    Element.prototype.scrollIntoView = jest.fn();
    const { container } = render(<Form {...formProps()} />);
    fireEvent.submit(byName(container, "title").form as HTMLFormElement);
    const title = byName(container, "title");
    expect(container.querySelector("#title-error")).toHaveTextContent("**Required");
    expect(title).toHaveAttribute("aria-invalid", "true");
    expect(title).toHaveAttribute("aria-required", "true");
  });
});

describe("aria-required only where the role allows it", () => {
  const props = (type: string): FormFieldProps => ({
    name: "title",
    value: "",
    placeholder: "",
    label: "Title",
    type,
    fieldId: "title-id",
    dataList: { title: [{ name: "One", value: "one", label: "One" }] },
    isRequired: true,
    handleChange: () => {},
  });

  it.each([
    ["text", "input"],
    ["textarea", "textarea"],
    ["select", "select"],
    ["date-day", "select"],
    ["date-week", "select"],
    ["date-time", "input"],
    ["number", "input"],
  ])("sets it on the native %s control", (type, selector) => {
    const { container } = render(<Field {...props(type)} />);
    expect(container.querySelector(selector)).toHaveAttribute("aria-required", "true");
    expect(container.querySelector(".label-required")).toBeInTheDocument();
  });

  it("sets it on both price inputs", () => {
    const { container } = render(<Field {...props("price-dollars-cents")} />);
    const inputs = container.querySelectorAll("input");
    expect(inputs).toHaveLength(2);
    inputs.forEach((input) => expect(input).toHaveAttribute("aria-required", "true"));
  });

  it("sets it on an auth field, which dispatches by name", () => {
    const { container } = render(<Field {...props("text")} name="password" label="Password" />);
    expect(container.querySelector('input[name="password"]')).toHaveAttribute("aria-required", "true");
  });

  it.each(["date", "datalist"])("keeps it off the buttons a %s field renders, leaving the label word", (type) => {
    const { container } = render(<Field {...props(type)} />);
    expect(container.querySelector("[aria-required]")).not.toBeInTheDocument();
    expect(container.querySelector("label .sr-only")).toHaveTextContent("required");
  });

  it("names a required file field's choose button by its words, then the label", () => {
    const { container } = render(<Field {...props("file")} label="Logo" />);
    expect(screen.getByRole("button", { name: "Choose a file Logo required" })).toBeInTheDocument();
    expect(container.querySelector('input[type="file"]')).toHaveAttribute("aria-required", "true");
  });

  it("leaves an optional file field's choose button as it was", () => {
    render(<Field {...props("file")} label="Logo" isRequired={false} />);
    const choose = screen.getByRole("button", { name: "Choose a file" });
    expect(choose).not.toHaveAttribute("aria-labelledby");
    expect(choose).not.toHaveAttribute("id");
  });
});

describe("InputCheckbox draws the marker in both label branches", () => {
  it("in the Label branch", () => {
    const { container } = render(<InputCheckbox name="agree" value={false} onChange={jest.fn()} label="Agree" isRequired requiredLabel="obligatorio" />);
    expect(screen.getByRole("checkbox", { name: "Agree obligatorio" })).toHaveAttribute("aria-required", "true");
    expect(container.querySelector(".label-required")).toBeInTheDocument();
  });

  it("in the link branch", () => {
    const { container } = render(
      <InputCheckbox
        name="agree"
        value={false}
        onChange={jest.fn()}
        label="I agree to the Terms"
        populateLink={[{ word: "Terms", link: "https://example.com/terms" }]}
        isRequired
      />
    );
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toHaveAttribute("aria-required", "true");
    expect(container.querySelector("label .label-required")).toBeInTheDocument();
    expect(container.querySelector("label .sr-only")).toHaveTextContent("required");
  });

  it("draws neither and sets no aria-required when optional", () => {
    const { container } = render(<InputCheckbox name="agree" value={false} onChange={jest.fn()} label="Agree" />);
    expect(screen.getByRole("checkbox")).not.toHaveAttribute("aria-required");
    expect(container.querySelector(".label-required")).not.toBeInTheDocument();
  });
});
