// The 4.x opening hours table the Footer renders when given hoursOfOperation. It keeps the 4.x
// classes so existing styles hold; it is not exported from main.ts, and new tables use Table.
import TableColumn from "@nxs-molecules/table/TableColumn";
import TableHeader from "@nxs-organism/table/TableHeader";
import type { PHoursOfOperation } from "nxs-navigation";

interface PHours {
  data: PHoursOfOperation;
}
const HoursOfOperation = ({ data }: PHours) => {
  const { days, header, footer } = data;
  const hasCaption = Boolean(header?.title || header?.subtitle);

  return (
    <div className="hours-of-operation-wrapper">
      <table className="table hours-of-operation">
        {/* HTML allows one caption per table, as the table's first child, so the title and the
            subtitle share it as two lines rather than drawing two captions. */}
        {hasCaption && (
          <caption className="table-caption-stack">
            {header?.title && <span className="table-title">{header.title}</span>}
            {header?.subtitle && <span className="table-subtitle">{header.subtitle}</span>}
          </caption>
        )}
        <TableHeader data={days.map((day) => ({ ...day, isHeader: true }))} />
        <tbody className="table-body">
          <TableColumn data={days.map((day) => ({ ...day, value: day.details }))} />
        </tbody>
        {/* A caption is not allowed inside tfoot, so the footer note is one cell spanning every day. */}
        {footer?.data && (
          <tfoot className="table-footer">
            <tr>
              <td className="table-footer-caption" colSpan={Math.max(days.length, 1)}>
                {footer.data}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
};
export default HoursOfOperation;
