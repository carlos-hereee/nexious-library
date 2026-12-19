import { Button, ButtonCancel } from "@nxs-atoms";
import type { FormFieldProps } from "nxs-form";
import { Loading } from "@nxs-molecules";
import { EntryFieldContext, buildEntryFieldScope } from "@nxs-utils/form/entryFieldContext";
import { devWarn } from "@nxs-utils/app/devWarn";
import { withCurrentCopy } from "@nxs-utils/form/formatForm";
import Field from "./Field";
import EntryNavigator from "./EntryNavigator";

const FormField = (props: FormFieldProps) => {
  // key variables
  const { fieldHeading, name, isEntry, entries, entry, fieldId, disableForm, fieldWords } = props;

  if (isEntry && entry && entries) {
    const { activeEntry, confirmRemoval } = props;
    const { onMultiplyClick, handleChange, onRemovalClick, setActiveEntry, setConfirmRemovals } = props;
    // Degrade gracefully instead of throwing. A throw on the render path crashes the whole
    // consumer subtree (the library ships no error boundary), so a missing entry config
    // would white-screen the form. This mirrors Form.tsx (a dev warning and a bail instead of a
    // throw) and the existing `return <Loading />` a few lines down.
    if (!activeEntry) {
      devWarn(
        "FormField",
        `entry field "${name}" has no activeEntry, so it shows a loading state until one is set. Form passes activeEntry for entry and multiply groups.`
      );
      return <Loading />;
    }
    const targetEntry = entries[activeEntry];
    if (!entries[activeEntry]) return <Loading />;
    const { groupName, onMultiply, canMultiply, canRemove } = entries[activeEntry][0];
    const targetList = Object.keys(entries);
    const activeIdx = targetList.findIndex((s) => s === activeEntry);
    // groupName drives the entry switcher and removal callbacks; without it the group cannot
    // render, so bail to the loading state rather than throw.
    if (!groupName) {
      devWarn(
        "FormField",
        `entry group "${activeEntry}" has no groupName on its first entry, so the group cannot render and shows a loading state.`
      );
      return <Loading />;
    }
    // onMultiply / canMultiply / canRemove are optional capabilities, the JSX below already
    // guards on each ({onMultiply && ...}, {canMultiply && ...}, {canRemove && ...}), so a
    // missing or false value simply hides that control. No throw needed.

    // A group whose every field is an upload (the merch catalog) is a gallery: the active image
    // renders large with the switcher as a vertical rail beside it. Every other group puts the
    // switcher as a horizontal strip above the fields. Derived from the group's own field config,
    // so a consumer opts in by declaring the field types it already declares. The length guard
    // matters because [].every() is true, and an empty group has no gallery to show.
    //
    // What changed: isGallery now chooses only the LAYOUT. It used to choose between two entirely
    // different switcher components, one showing thumbnails and one showing numbered boxes.
    const isGallery = targetEntry.length > 0 && targetEntry.every((field) => field.type === "file");
    // `addon` is reset AFTER the spreads on purpose. `props` is the group's own FormFieldProps and
    // would otherwise carry the consumer's node for this field name into every slot of the group.
    // Addons belong to top level fields (see FormProps.fieldAddons); a repeating group has no single
    // label for one to sit beside.
    //
    // The provider scopes every control's DOM id to this card. It renders no element, so the only
    // markup a card changes is its ids, and a top level field below never sees it. See useFieldDomId.
    const fields = (
      <EntryFieldContext.Provider value={buildEntryFieldScope(groupName, activeIdx)}>
        {targetEntry.map((p) => (
          <Field
            key={p.fieldId}
            {...props}
            // Relabeled here and not in `entries`: EntryNavigator mints a blob url per upload
            // whenever entries is a new object, so it must keep the state's own reference.
            {...withCurrentCopy(p, entry)}
            addon={undefined}
            // Cleared like addon. Required validation never reads a card's live value: it checks the
            // copy seeded into Form's top level values, which typing into a card does not update, so
            // a slot marker would promise a check that cannot be met (2026-11 item 326).
            isRequired={undefined}
            handleChange={(e) => handleChange && handleChange(e, p.fieldId)}
          />
        ))}
      </EntryFieldContext.Provider>
    );

    return (
      <div className={isGallery ? "container entry-gallery" : "container"} id={fieldId}>
        {isGallery ? <div className="entry-gallery-main">{fields}</div> : null}
        <EntryNavigator
          entries={entries}
          activeEntry={activeEntry}
          max={entry.max}
          isDisabled={disableForm}
          itemNoun={isGallery ? "Image" : "Entry"}
          orientation={isGallery ? "rail" : "strip"}
          railLabel={onMultiply?.name || groupName}
          formatCount={fieldWords?.entryCount}
          formatPosition={fieldWords?.entryPosition}
          emptyLabel={fieldWords?.entryEmpty}
          onSelect={(sharedKey) => setActiveEntry && setActiveEntry({ [groupName]: sharedKey })}
        />
        {!isGallery ? fields : null}
        {onMultiply && (
          <div className="buttons-container">
            {canRemove && onRemovalClick && (
              <ButtonCancel
                label={entry.removalLabel || onMultiply.removalLabel}
                confirmSubmit={confirmRemoval}
                toggleLabel={fieldWords?.skipRemovalQuestion || "Don't show again"}
                onSubmit={() => onRemovalClick(groupName, activeIdx)}
                onClick={() => setConfirmRemovals && setConfirmRemovals(!confirmRemoval)}
              />
            )}
            {canMultiply && (
              <Button
                label={entry.additionLabel || onMultiply.additionLabel}
                isDisable={targetList.length === entry.max}
                title={
                  targetList.length === entry.max
                    ? fieldWords?.entriesFull || "No more allowed"
                    : fieldWords?.addEntry || "Add another"
                }
                onClick={onMultiplyClick}
              />
            )}
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="form-field" id={fieldId}>
      {fieldHeading && fieldHeading[name] && <h3 className="heading">{fieldHeading[name]}</h3>}
      <Field {...props} />
    </div>
  );
};

export default FormField;
