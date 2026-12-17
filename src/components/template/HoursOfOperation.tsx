// The opening hours table the Footer renders when given hoursOfOperation, drawn through the
// library's one data table (Table, styled as nxs-table) since 2026-12 item 487. One dense row per
// day: the day is the row header that labels its hours, so the table has no column header row.
// It is not exported from main.ts, and it holds no copy: every word arrives through `data`.
import Table from "@nxs-organism/table/Table";
import { capFirstCharacter } from "@nxs-utils/data/text";
import type { TableColumn, TableRowData } from "custom-props";
import type { PHoursOfOperation } from "nxs-navigation";

interface PHours {
  data: PHoursOfOperation;
}

// The headers are null, not "", because the header row is never drawn and a string header would
// become an empty data-label on every cell (stackedCellLabel).
const HOURS_COLUMNS: TableColumn[] = [
  { key: "day", header: null, isRowHeader: true },
  { key: "hours", header: null },
];

const HoursOfOperation = ({ data }: PHours) => {
  const { days, header, footer } = data;
  // Table needs a caption because the caption names its scroll region, and the library has no
  // words of its own to put there, so without a title there is no table.
  if (!header?.title) return null;

  const rows: TableRowData[] = days.map((day, index) => ({
    id: day.uid ?? String(index),
    cells: { day: capFirstCharacter(day.value ?? ""), hours: day.details ?? "" },
  }));
  const caption = (
    <>
      {header.title}
      {header.subtitle && <span className="nxs-table-caption-subtitle">{header.subtitle}</span>}
    </>
  );
  // A caption is not allowed inside tfoot, so the footer note is one cell spanning both columns.
  const footerRow = footer?.data ? (
    <tr>
      <td colSpan={HOURS_COLUMNS.length}>{footer.data}</td>
    </tr>
  ) : undefined;

  return (
    <Table caption={caption} columns={HOURS_COLUMNS} rows={rows} footer={footerRow} hasHeaderRow={false} isDense />
  );
};
export default HoursOfOperation;
