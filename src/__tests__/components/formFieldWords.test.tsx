// FormProps.fieldWords (2026-11 item 410): the words Form's own controls draw reach the file picker and
// the entry switcher, at the top level and inside a repeating group, and a password field's eye button
// (2026-12 item 84), and a form passing none keeps the English ones.
import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import type { FormFieldWords, FormProps } from "nxs-form";
import Form from "../../components/template/Form";

const WORDS: FormFieldWords = {
  selectFile: "Elegir archivo",
  removeFile: "Quitar archivo",
  imagePreview: "Vista previa",
  entryCount: (count, max) => `${count} de ${max}`,
  entryPosition: (position, count) => `Elemento ${position} de ${count}`,
  entryEmpty: "vacío",
  addEntry: "Agregar otro",
  entriesFull: "No se permiten más",
};

const formProps = (fieldWords?: FormFieldWords, max = 20): FormProps =>
  ({
    initialValues: { hero: "https://cdn.example/hero.png", hasItems: true },
    labels: { hero: "Portada", hasItems: "Tiene elementos" },
    types: { hero: "file", hasItems: "checkbox" },
    placeholders: {},
    addEntry: {
      hasItems: {
        groupName: "items",
        initialValues: { question: "", photo: "" },
        labels: { question: "Pregunta", photo: "Foto" },
        types: { question: "text", photo: "file" },
        placeholders: {},
        canMultiply: true,
        canRemove: true,
        max,
        additionLabel: "Otra",
        removalLabel: "Quitar",
      },
    },
    entries: { items: [{ question: "", photo: "" }] },
    fieldWords,
    onSubmit: jest.fn(),
  }) as unknown as FormProps;

describe("Form fieldWords", () => {
  it("reaches the top level picker, a group's picker and the switcher", () => {
    render(<Form {...formProps(WORDS)} />);
    expect(screen.getAllByRole("button", { name: "Elegir archivo" })).toHaveLength(2);
    // The remove button and the preview's x share the words (2026-11 item 326).
    expect(screen.getAllByRole("button", { name: "Quitar archivo" })).toHaveLength(2);
    expect(screen.getAllByText("Vista previa")).toHaveLength(2);
    expect(screen.getByText("1 de 20")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Elemento 1 de 1, vacío" })).toBeInTheDocument();
    expect(screen.getByTitle("Agregar otro")).toBeInTheDocument();
    ["Choose a file", "Remove File", "Image Preview", "1 of 20"].forEach((english) =>
      expect(screen.queryByText(english)).not.toBeInTheDocument()
    );
  });

  it("says a full group is full in the consumer's words", () => {
    render(<Form {...formProps(WORDS, 1)} />);
    expect(screen.getByTitle("No se permiten más")).toBeInTheDocument();
  });

  it("keeps every English word when none are passed", () => {
    render(<Form {...formProps()} />);
    expect(screen.getAllByRole("button", { name: "Choose a file" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Remove File" })).toHaveLength(2);
    expect(screen.getAllByText("Image Preview")).toHaveLength(2);
    expect(screen.getByText("1 of 20")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entry 1 of 1, empty" })).toBeInTheDocument();
    expect(screen.getByTitle("Add another")).toBeInTheDocument();
  });
});

describe("Form fieldWords on a password field", () => {
  const passwordForm = (fieldWords?: FormFieldWords) => (
    <Form
      initialValues={{ password: "hunter22" }}
      labels={{ password: "Contraseña" }}
      placeholders={{ password: "Contraseña" }}
      fieldWords={fieldWords}
      onSubmit={jest.fn()}
    />
  );

  it("names the eye button in the consumer's words, hidden and shown", () => {
    render(passwordForm({ showPassword: "Mostrar contraseña", hidePassword: "Ocultar contraseña" }));
    fireEvent.click(screen.getByRole("button", { name: "Mostrar contraseña" }));
    expect(screen.getByRole("button", { name: "Ocultar contraseña" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /password/i })).not.toBeInTheDocument();
  });

  it("follows a language switch while the password is shown", () => {
    const { rerender } = render(passwordForm());
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    rerender(passwordForm({ hidePassword: "Ocultar contraseña" }));
    expect(screen.getByRole("button", { name: "Ocultar contraseña" })).toBeInTheDocument();
    expect(screen.getByDisplayValue("hunter22")).toHaveAttribute("type", "text");
  });

  it("keeps the English names when none are passed", () => {
    render(passwordForm({ required: "obligatorio" }));
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(screen.getByRole("button", { name: "Hide password" })).toBeInTheDocument();
  });
});
