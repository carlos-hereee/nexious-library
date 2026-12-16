// Form seeds its fields once, on mount, so labels and placeholders handed to it later used to be
// ignored and a page that switched language kept its first language's fields (2026-12 item 84). New
// copy must reach the screen without a remount, so what a person typed, the errors on show and the
// focused control all survive it.
import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { FormProps } from "nxs-form";
import Form from "../../components/template/Form";

const ENGLISH = {
  labels: { username: "Username", newPassword: "New password" },
  placeholders: { username: "Your username", newPassword: "Your new password" },
};
const SPANISH = {
  labels: { username: "Usuario", newPassword: "Nueva contraseña" },
  placeholders: { username: "Tu usuario", newPassword: "Tu nueva contraseña" },
};

const accountProps = (copy: Partial<FormProps>, over: Partial<FormProps> = {}): FormProps =>
  ({
    initialValues: { username: "", newPassword: "" },
    onSubmit: jest.fn(),
    ...copy,
    ...over,
  } as unknown as FormProps);

const inputNamed = (name: string) => {
  const input = document.querySelector<HTMLInputElement>(`input[name="${name}"]`);
  if (!input) throw new Error(`No input named ${name} rendered`);
  return input;
};

// jsdom has no scrollIntoView, and a failed submit scrolls to the first error.
beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
});

describe("Form given new labels while it is open", () => {
  it("draws the new labels and placeholders, on a plain field and on a password field", () => {
    const { rerender } = render(<Form {...accountProps(ENGLISH)} />);
    expect(screen.getByLabelText("Username")).toBe(inputNamed("username"));

    rerender(<Form {...accountProps(SPANISH)} />);

    expect(screen.getByLabelText("Usuario")).toBe(inputNamed("username"));
    expect(screen.getByLabelText("Nueva contraseña")).toBe(inputNamed("newPassword"));
    expect(inputNamed("username")).toHaveAttribute("placeholder", "Tu usuario");
    expect(inputNamed("newPassword")).toHaveAttribute("placeholder", "Tu nueva contraseña");
    expect(screen.queryByText("Username")).not.toBeInTheDocument();
  });

  it("keeps typed values, the same inputs and focus, and submits what was typed", async () => {
    const onSubmit = jest.fn();
    const { rerender } = render(<Form {...accountProps(ENGLISH, { onSubmit })} />);
    const username = inputNamed("username");
    fireEvent.change(username, { target: { value: "sam" } });
    fireEvent.change(inputNamed("newPassword"), { target: { value: "brandnewpassword" } });
    username.focus();

    rerender(<Form {...accountProps(SPANISH, { onSubmit })} />);

    expect(inputNamed("username")).toBe(username);
    expect(username).toHaveValue("sam");
    expect(inputNamed("newPassword")).toHaveValue("brandnewpassword");
    expect(username).toHaveFocus();

    fireEvent.submit(document.querySelector("form") as HTMLFormElement);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ username: "sam", newPassword: "brandnewpassword" }));
  });

  it("keeps a validation error on the field it belongs to", () => {
    const schema = { required: ["username"] };
    const { rerender } = render(<Form {...accountProps(ENGLISH, { schema })} />);
    fireEvent.submit(document.querySelector("form") as HTMLFormElement);
    expect(inputNamed("username")).toHaveAttribute("aria-invalid", "true");

    rerender(<Form {...accountProps(SPANISH, { schema })} />);

    expect(inputNamed("username")).toHaveAttribute("aria-invalid", "true");
    expect(document.querySelectorAll(".field-error")).toHaveLength(1);
  });

  it("keeps the label a field already had when the new labels leave it out", () => {
    const { rerender } = render(<Form {...accountProps(ENGLISH)} />);
    rerender(<Form {...accountProps({ labels: { username: "Usuario" } })} />);
    expect(screen.getByLabelText("Usuario")).toBeInTheDocument();
    expect(screen.getByLabelText("New password")).toBeInTheDocument();
    expect(inputNamed("newPassword")).toHaveAttribute("placeholder", "Your new password");
  });
});

describe("Form given new labels for a repeating group", () => {
  const groupProps = (question: string, placeholder: string, additionLabel: string, removalLabel: string): FormProps =>
    ({
      // `title` is also a field of the group: each must read its own copy.
      initialValues: { title: "", hasItems: true },
      labels: { title: `Page ${question}`, hasItems: "Has items" },
      types: { hasItems: "checkbox" },
      addEntry: {
        hasItems: {
          groupName: "items",
          initialValues: { title: "" },
          labels: { title: question },
          placeholders: { title: placeholder },
          types: { title: "text" },
          canMultiply: true,
          max: 5,
          additionLabel,
          removalLabel,
        },
      },
      entries: { items: [{ title: "" }] },
      onSubmit: jest.fn(),
    } as unknown as FormProps);

  it("redraws the card's labels and buttons and keeps what was typed in it", () => {
    const { rerender } = render(<Form {...groupProps("Question", "Ask it", "Another", "Remove")} />);
    const card = screen.getByLabelText("Question");
    fireEvent.change(card, { target: { value: "Why?" } });

    rerender(<Form {...groupProps("Pregunta", "Hazla", "Otra", "Quitar")} />);

    expect(screen.getByLabelText("Pregunta")).toBe(card);
    expect(card).toHaveValue("Why?");
    expect(card).toHaveAttribute("placeholder", "Hazla");
    expect(screen.getByLabelText("Page Pregunta")).not.toBe(card);
    expect(screen.getByText("Otra")).toBeInTheDocument();
    expect(screen.getByText("Quitar")).toBeInTheDocument();
  });
});
