import { useEffect, useState } from "react";
import { useRequiredProps } from "@nxs-utils/hooks/useRequiredProps";
import { ErrorMessages } from "@nxs-molecules/index";
import { Form, FormNavigation } from "@nxs-organism/index";
import type { FormValueProps, PaginateFormProps } from "nxs-form";
import Dialog from "./Dialog";

const PaginateForm: React.FC<PaginateFormProps> = (props) => {
  // handle required props errors
  const { order, paginate, responseError, navigationHeading, page, hideNavigation, previewPage, className, isDev } = props;
  const { onFormSubmit, setNewPage, onPageClick, onCancel, onDialogClose } = props;
  const { errors, lightColor } = useRequiredProps({ paginate });
  // key variables
  const [initialValues, setInitialValues] = useState<FormValueProps>();
  const [pageNumber, setPageNumber] = useState<number>(page || 0);
  // `paginate` is required, but a caller can still pass nothing or [] at runtime. Every read
  // above the guard below tolerates that, so the render reaches the dev panel instead of
  // crashing on `paginate[0]` with a TypeError that names nothing.
  const current = paginate?.[pageNumber];
  // formId is optional on a standalone Form, but PaginateForm uses it to key each
  // page's submitted values, so fall back to the page index when a form omits it.
  const formOrder = order || (paginate ?? []).map((f, i) => f.formId ?? String(i));
  // const total = formOrder.length;
  const formId = current?.formId ?? String(pageNumber);
  const onViewPreview = current?.onViewPreview;
  const heading = current?.heading;
  const addEntry = current?.addEntry;
  const labels = current?.labels;
  const placeholders = current?.placeholders;
  const types = current?.types;
  const submitLabel = current?.submitLabel;
  const schema = current?.schema;
  const fieldHeading = current?.fieldHeading;
  const withFileUpload = current?.withFileUpload;
  const dataList = current?.dataList;
  const clearSelection = current?.clearSelection;
  const previewLabel = current?.previewLabel;

  useEffect(() => {
    const activePage = paginate?.[pageNumber];
    if (pageNumber < 0 || !activePage) return;
    if (setNewPage) setNewPage(pageNumber);
    setInitialValues(activePage.initialValues);
  }, [pageNumber, paginate]);

  const handlePageClick = (nextPage: number) => {
    //  reset initial values to redender form component
    if (onPageClick) onPageClick();
    setInitialValues(undefined);
    setPageNumber(nextPage);
  };

  const handlePaginateSubmit = (formValues: FormValueProps) => {
    const next = formOrder[pageNumber + 1];
    if (onFormSubmit) onFormSubmit({ [formId]: formValues });
    // if next is undefined its the last form
    if (next) {
      const nextPage = formOrder.findIndex((form) => form === next);
      handlePageClick(nextPage);
    }
  };
  const onSubmit = (values: FormValueProps) => {
    if (current.onSubmit) current.onSubmit(values);
    else handlePaginateSubmit(values);
  };

  if (lightColor === "red") {
    return <ErrorMessages errors={errors} component="PaginateForm" isDev={isDev} />;
  }
  return (
    <div className="container">
      {!hideNavigation && (
        <FormNavigation
          heading={navigationHeading}
          formOrder={formOrder}
          pageNumber={pageNumber}
          onClick={(idx) => handlePageClick(idx)}
        />
      )}
      {initialValues && (
        <Form
          initialValues={initialValues}
          onSubmit={onSubmit}
          formId={formId}
          labels={labels}
          dataList={dataList}
          placeholders={placeholders}
          submitLabel={submitLabel}
          types={types}
          className={className}
          withFileUpload={withFileUpload}
          responseError={responseError}
          schema={schema}
          clearSelection={clearSelection}
          addEntry={addEntry}
          fieldHeading={fieldHeading}
          heading={heading}
          onCancel={onCancel}
          onViewPreview={onViewPreview}
          previewLabel={previewLabel}
        />
      )}
      {previewPage && (
        <Dialog onDialogClose={onDialogClose} className={className}>
          {previewPage}
        </Dialog>
      )}
    </div>
  );
};
export default PaginateForm;
