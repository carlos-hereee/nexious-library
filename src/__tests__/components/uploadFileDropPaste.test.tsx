// UploadFile drop and paste (2026-11 item 326 Phase 2): an image dropped on or pasted into the
// default render previews and reaches onSelect through the same path as a picked one; a non image,
// a text paste, a disabled field and the renderTrigger mode are left alone; and the words it draws
// come from props, with the drop hint reaching it through Form's fieldWords.
import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import UploadFile from "@nxs-molecules/forms/UploadFile";
import Field from "@nxs-molecules/forms/Field";
import type { FormFieldProps } from "nxs-form";

const PREVIEW_URL = "blob:dropped-preview";

const makeFile = (fileName: string, type: string) => new File(["bytes"], fileName, { type });
const image = () => makeFile("logo.png", "image/png");
const pdf = () => makeFile("terms.pdf", "application/pdf");

// What a browser hands a drag carrying files from the desktop: the "Files" type and the files.
// dropEffect starts at "move", a value the handler never writes, so a test reading "copy" or "none"
// afterwards proves the handler set it.
const fileTransfer = (files: File[]) => ({ dataTransfer: { types: ["Files"], files, dropEffect: "move" } });

let createObjectURL: jest.Mock;

beforeEach(() => {
  // jsdom implements no object URLs, and the default render previews a File through one.
  createObjectURL = jest.fn(() => PREVIEW_URL);
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectURL });
});

const renderUpload = (over: Partial<React.ComponentProps<typeof UploadFile>> = {}) => {
  const onSelect = jest.fn();
  const view = render(<UploadFile input={{ name: "logo" }} label="Logo" value="" onSelect={onSelect} {...over} />);
  const zone = view.container.querySelector<HTMLElement>(".field-upload");
  if (!zone) throw new Error("UploadFile rendered no .field-upload wrapper");
  // The mount echo of an empty value is not a pick, so the assertions below count only new calls.
  onSelect.mockClear();
  return { ...view, zone, onSelect };
};

const previewSrc = (container: HTMLElement) => container.querySelector(".preview-hero-container img")?.getAttribute("src");

describe("UploadFile takes a dropped image", () => {
  it("previews it and hands it to onSelect", () => {
    const { container, zone, onSelect } = renderUpload();
    const file = image();
    fireEvent.drop(zone, fileTransfer([file]));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(file);
    expect(previewSrc(container)).toBe(PREVIEW_URL);
  });

  it("takes only the first image of a multi file drop", () => {
    const { zone, onSelect } = renderUpload();
    const first = image();
    const second = makeFile("other.png", "image/png");
    fireEvent.drop(zone, fileTransfer([pdf(), first, second]));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(first);
  });

  it("ignores a dropped PDF without a word", () => {
    const { container, zone, onSelect } = renderUpload();
    fireEvent.drop(zone, fileTransfer([pdf()]));
    expect(onSelect).not.toHaveBeenCalled();
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(container.querySelector('[role="alert"]')).not.toBeInTheDocument();
  });

  it("ignores a drop while disabled and refuses the drop cursor", () => {
    const { zone, onSelect } = renderUpload({ input: { name: "logo", isDisabled: true } });
    const over = fileTransfer([image()]);
    fireEvent.dragOver(zone, over);
    expect(over.dataTransfer.dropEffect).toBe("none");
    fireEvent.drop(zone, fileTransfer([image()]));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("offers a copy while enabled and cancels the browser's own drop so the page never navigates", () => {
    const { zone } = renderUpload();
    const over = fileTransfer([image()]);
    expect(fireEvent.dragOver(zone, over)).toBe(false);
    expect(over.dataTransfer.dropEffect).toBe("copy");
    expect(fireEvent.drop(zone, fileTransfer([pdf()]))).toBe(false);
  });

  it("leaves a drag that carries no files alone", () => {
    const { zone } = renderUpload();
    expect(fireEvent.dragOver(zone, { dataTransfer: { types: ["text/plain"], files: [] } })).toBe(true);
    fireEvent.dragEnter(zone, { dataTransfer: { types: ["text/plain"], files: [] } });
    expect(zone).not.toHaveClass("field-upload-dragging");
  });
});

describe("UploadFile marks the drop zone while files hover over it", () => {
  it("stays marked while the drag crosses its child buttons, and clears on the last leave", () => {
    const { zone, container } = renderUpload();
    const button = screen.getByRole("button", { name: "Choose a file" });
    fireEvent.dragEnter(zone, fileTransfer([image()]));
    expect(zone).toHaveClass("field-upload-dragging");
    // Entering a child fires dragenter on it before dragleave on the wrapper, so a depth count is
    // what keeps the outline steady.
    fireEvent.dragEnter(button, fileTransfer([image()]));
    fireEvent.dragLeave(zone, fileTransfer([image()]));
    expect(zone).toHaveClass("field-upload-dragging");
    fireEvent.dragLeave(button, fileTransfer([image()]));
    expect(zone).not.toHaveClass("field-upload-dragging");
    expect(container.querySelectorAll(".field-upload-dragging")).toHaveLength(0);
  });

  it("clears on drop and on dragend", () => {
    const { zone } = renderUpload();
    fireEvent.dragEnter(zone, fileTransfer([image()]));
    fireEvent.drop(zone, fileTransfer([image()]));
    expect(zone).not.toHaveClass("field-upload-dragging");
    fireEvent.dragEnter(zone, fileTransfer([image()]));
    fireEvent.dragEnd(zone, fileTransfer([image()]));
    expect(zone).not.toHaveClass("field-upload-dragging");
  });

  it("never marks a disabled field", () => {
    const { zone } = renderUpload({ input: { name: "logo", isDisabled: true } });
    fireEvent.dragEnter(zone, fileTransfer([image()]));
    expect(zone).not.toHaveClass("field-upload-dragging");
  });
});

describe("UploadFile takes a pasted image", () => {
  it("previews it, hands it to onSelect and keeps the paste from going anywhere else", () => {
    const { container, zone, onSelect } = renderUpload();
    const file = image();
    expect(fireEvent.paste(zone, { clipboardData: { files: [file] } })).toBe(false);
    expect(onSelect).toHaveBeenCalledWith(file);
    expect(previewSrc(container)).toBe(PREVIEW_URL);
  });

  it("leaves a text paste untouched", () => {
    const { zone, onSelect } = renderUpload();
    expect(fireEvent.paste(zone, { clipboardData: { files: [] } })).toBe(true);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("leaves a pasted non image untouched", () => {
    const { zone, onSelect } = renderUpload();
    expect(fireEvent.paste(zone, { clipboardData: { files: [pdf()] } })).toBe(true);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("ignores a paste while disabled", () => {
    const { zone, onSelect } = renderUpload({ input: { name: "logo", isDisabled: true } });
    expect(fireEvent.paste(zone, { clipboardData: { files: [image()] } })).toBe(true);
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe("UploadFile with renderTrigger takes no drop or paste", () => {
  it("draws no drop zone and no hint", () => {
    const onSelect = jest.fn();
    const { container } = render(
      <UploadFile
        input={{ name: "hero" }}
        label="Hero"
        value=""
        onSelect={onSelect}
        renderTrigger={({ openPicker }) => (
          <button type="button" onClick={openPicker}>
            Change hero image
          </button>
        )}
      />
    );
    expect(container.querySelector(".field-upload")).not.toBeInTheDocument();
    expect(container.querySelector(".field-upload-drop-hint")).not.toBeInTheDocument();
    fireEvent.drop(screen.getByRole("button", { name: "Change hero image" }), fileTransfer([image()]));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("names its hidden input by label, then by selectLabel, never the English constant", () => {
    const { container } = render(
      <UploadFile input={{ name: "hero" }} label="" selectLabel="Elegir archivo" value="" onSelect={jest.fn()} renderTrigger={() => null} />
    );
    expect(container.querySelector('input[type="file"]')).toHaveAttribute("aria-label", "Elegir archivo");
  });
});

describe("UploadFile draws its words from props", () => {
  it("renders the drop hint, the preview words and the remove words it is given", () => {
    const { container } = renderUpload({
      value: "https://cdn.example/logo.png",
      removeLabel: "Quitar archivo",
      previewLabel: "Vista previa",
      dropHint: "o suelta una imagen aquí",
    });
    expect(container.querySelector(".field-upload-drop-hint")).toHaveTextContent("o suelta una imagen aquí");
    expect(screen.getByText("Vista previa")).toBeInTheDocument();
    expect(screen.getByText("Quitar archivo", { selector: "button" })).toBeInTheDocument();
    // The small x on the preview is named by removeLabel too, not by its "x" glyph.
    const removeButtons = screen.getAllByRole("button", { name: "Quitar archivo" });
    expect(removeButtons).toHaveLength(2);
    expect(removeButtons.some((button) => button.textContent === "x")).toBe(true);
  });

  it("keeps the English drop hint when none is given", () => {
    const { container } = renderUpload();
    expect(container.querySelector(".field-upload-drop-hint")).toHaveTextContent("or drop an image here");
  });

  it("gives the preview image the field label as its alt", () => {
    const { container } = renderUpload({ value: "https://cdn.example/logo.png" });
    expect(container.querySelector(".preview-hero-container img")).toHaveAttribute("alt", "Logo");
  });

  it("reaches the Form's file field through fieldWords.dropHint", () => {
    const props: FormFieldProps = {
      name: "logo",
      value: "",
      placeholder: "",
      label: "Logo",
      type: "file",
      fieldId: "logo-id",
      fieldWords: { dropHint: "o suelta una imagen aquí" },
      handleChange: jest.fn(),
    };
    const { container } = render(<Field {...props} />);
    expect(container.querySelector(".field-upload-drop-hint")).toHaveTextContent("o suelta una imagen aquí");
  });
});
