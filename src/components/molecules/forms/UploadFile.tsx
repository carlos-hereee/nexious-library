// An image picker built on a hidden native file input. By default it draws its own choose button,
// remove buttons and preview, and echoes `value` through `onSelect`; with `renderTrigger` the
// consumer's element (the image itself) opens the picker and the consumer draws the preview.
// It does not upload anything: the File goes back through `onSelect`. Called by the Form's file
// field (fieldRegistry renderFile) and directly by consumers through `@nxs-molecules`. The default
// render also takes an image dropped on it or pasted into it (2026-11 item 326); renderTrigger mode
// does not, because there the consumer owns the element and its preview.
import { Button, Label } from "@nxs-atoms/index";
import { useEffect, useRef, useState } from "react";
import { Hero } from "@nxs-molecules";
import type { UploadFileProps } from "nxs-form";
import { urlFile } from "@nxs-utils/data/urlFile";
import { useFieldDomId } from "@nxs-utils/hooks/useFieldDomId";
import { buildNxsButtonClass } from "../../../@types/Variant";

// The English words, used where a consumer passes none of its own (2026-11 item 410).
const SELECT_LABEL = "Choose a file";
const REMOVE_LABEL = "Remove File";
const PREVIEW_LABEL = "Image Preview";
const DROP_HINT = "or drop an image here";

// A drag or a clipboard can carry several files of any type; the picker's accept="image/*" is the
// rule, so the first image wins and anything else is ignored with no message (owner AFK decision
// on 2026-11 item 326: a PDF dropped here changes nothing, exactly as the picker refuses it).
const firstImageOf = (files: FileList | File[] | null | undefined): File | undefined =>
  Array.from(files ?? []).find((file) => file.type.startsWith("image/"));

// Only a drag that carries files is ours: dragging text or a link across the form must not light
// the zone up or be swallowed.
const carriesFiles = (event: React.DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes("Files");

const UploadFile: React.FC<UploadFileProps> = (props) => {
  const { label, hideLabels, onSelect, className, value, formMessage, input, error, renderTrigger } = props;
  const { selectLabel = SELECT_LABEL, removeLabel = REMOVE_LABEL, previewLabel = PREVIEW_LABEL } = props;
  const { dropHint = DROP_HINT } = props;
  const { isRequired, requiredLabel } = props;
  const { name, isDisabled } = input;
  const domId = useFieldDomId(name);
  const hasCustomTrigger = Boolean(renderTrigger);
  const hasRequiredName = Boolean(isRequired && label);
  // required props
  const [previewImage, setPreviewImage] = useState<string>("");
  const imageUploaderRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  // dragenter and dragleave fire for every child the pointer crosses (the buttons, the preview),
  // and entering a child fires before leaving its parent, so a boolean would flicker off over the
  // choose button. Counting the enters still open is what keeps the outline steady.
  const dragDepthRef = useRef(0);

  const formatImageData = (file: File | string) => {
    if (file) {
      const url = typeof file === "string" ? file : urlFile(file);
      setPreviewImage(url);
      onSelect(file);
    } else {
      setPreviewImage("");
      onSelect("");
    }
  };
  useEffect(() => {
    // A custom trigger draws its own preview, so echoing `value` back here would hand the consumer
    // a change nobody made (an in place editor would record an undo step for merely opening) and
    // would mint an object URL nothing revokes.
    if (hasCustomTrigger) return;
    formatImageData(value);
  }, [value]);

  const imageClick = () => {
    // Trigger the click event of the file input
    if (imageUploaderRef.current) imageUploaderRef.current.click();
  };

  const selectImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) formatImageData(selectedFile);
  };

  const handleRemoveImage = () => {
    formatImageData("");
    if (imageUploaderRef.current) imageUploaderRef.current.value = "";
  };

  const endDrag = () => {
    dragDepthRef.current = 0;
    setIsDragging(false);
  };

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    if (isDisabled || !carriesFiles(event)) return;
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    if (isDisabled || !carriesFiles(event)) return;
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setIsDragging(false);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    if (!carriesFiles(event)) return;
    // Cancelling dragover is what lets a drop land here at all. It is cancelled while disabled too,
    // with the "none" cursor, because an uncancelled file drop makes the browser open the file in
    // place of the page, and the owner's unsaved form goes with it.
    event.preventDefault();
    event.dataTransfer.dropEffect = isDisabled ? "none" : "copy";
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    if (!carriesFiles(event)) return;
    // Cancelled for the same reason as dragover, whether or not the file is taken.
    event.preventDefault();
    endDrag();
    if (isDisabled) return;
    const droppedImage = firstImageOf(event.dataTransfer.files);
    if (droppedImage) formatImageData(droppedImage);
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    if (isDisabled) return;
    const pastedImage = firstImageOf(event.clipboardData?.files);
    // Only a paste that carried an image is taken over, so pasting text into a form that happens
    // to sit inside this zone behaves exactly as it always did.
    if (!pastedImage) return;
    event.preventDefault();
    formatImageData(pastedImage);
  };

  const openPicker = () => {
    if (isDisabled) return;
    imageUploaderRef.current?.click();
  };

  const pickForCustomTrigger = (event: React.ChangeEvent<HTMLInputElement>) => {
    const pickedFile = event.target.files?.[0];
    // The consumer removes an image from its own draft, which this input never hears about, so
    // without the reset picking that same file again would fire no change event at all.
    event.target.value = "";
    if (pickedFile) onSelect(pickedFile);
  };

  if (renderTrigger) {
    // No `name` on purpose: the File reaches the consumer only through onSelect, and a named but
    // cleared input inside an enclosing <form> would add an empty file entry to its FormData.
    return (
      <>
        <input
          type="file"
          onChange={pickForCustomTrigger}
          accept="image/*"
          ref={imageUploaderRef}
          id={domId}
          aria-label={label || selectLabel}
          hidden
        />
        {renderTrigger({ openPicker, isDisabled: Boolean(isDisabled) })}
      </>
    );
  }

  // console.log("lightColor :>> ", lightColor);

  // if (lightColor === "red") {
  //   return <ErrorMessages errors={errors} component="Upload file" />;
  // }
  return (
    // The choose button stays the keyboard and screen reader path; these handlers only add a second
    // way in for a mouse or a clipboard, so the div takes no role, no click and no key.
    <div
      className={`field-upload ${className || ""}${isDragging ? " field-upload-dragging" : ""}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragEnd={endDrag}
      onPaste={handlePaste}
    >
      <div className="field-upload-field">
        {!hideLabels && (
          <Label
            name={name}
            label={label}
            error={error}
            message={formMessage}
            isRequired={isRequired}
            requiredLabel={requiredLabel}
          />
        )}
        <input
          type="file"
          onChange={selectImage}
          accept="image/*"
          name={name}
          ref={imageUploaderRef}
          id={domId}
          // The input is visually hidden behind a custom trigger button, so it still needs
          // an accessible name of its own for screen readers and file-picker tooling.
          aria-label={label || selectLabel}
          aria-required={isRequired || undefined}
          hidden
        />
        {/* Choosing a file is the neutral action and removing it the destructive one, on the nxs-btn
            family (2026-11 item 337); the legacy btn-main and btn-cancel classes stay beside them until
            2026-11 item 339 because the client still styles them. */}
        {/* The label's htmlFor points at the hidden input, which no one can focus, so the button a
            keyboard lands on would be named only "Choose a file". On a required field it is named
            by its own words and then the label, whose id Label sets only when required, so it reads
            "Choose a file, Logo required" (2026-11 item 326). */}
        <Button
          className={buildNxsButtonClass({ variant: "secondary", className: "btn-main" })}
          id={hasRequiredName ? `${domId}-choose` : undefined}
          aria-labelledby={hasRequiredName ? `${domId}-choose ${domId}-label` : undefined}
          onClick={imageClick} isDisabled={isDisabled}>
          {selectLabel}
        </Button>
        {/* Hidden on touch screens by CSS: a phone cannot drop a file on a page, so the hint would
            advertise an action that is not there. Paste stays on everywhere. */}
        <span className="field-upload-drop-hint">{dropHint}</span>
        {previewImage && (
          <Button
            className={buildNxsButtonClass({ variant: "danger", className: "btn-main btn-cancel hide-on-mobile" })}
            onClick={handleRemoveImage}>
            {removeLabel}
          </Button>
        )}
      </div>
      <div className="preview-hero-container">
        <span>{previewLabel}</span>
        {previewImage && <Button
            label="x"
            // Without its own name the button announces its glyph, "x"; it does what the remove
            // button beside the picker does, so it carries the same words.
            aria-label={removeLabel}
            onClick={handleRemoveImage}
            className={buildNxsButtonClass({ variant: "danger", size: "small", className: "btn-cancel preview-cancel" })}
          />}
        <Hero
          hero={{ url: previewImage, alt: label }}
          imageRef={imageRef}
          isDisable={isDisabled}
          onImageClick={imageClick}
          className="preview-hero"
        />
      </div>
    </div>
  );
};

export default UploadFile;
