import type { Meta, StoryObj } from "@storybook/react";
import type { PHoursOfOperation } from "nxs-navigation";
import Footer from "./Footer";
import "../stories/states-matrix.css";

/**
 * Footer with opening hours (2026-12 item 487).
 *
 * The hours render through the library Table: one dense row per day, the day is the row header
 * that labels its hours, and there is no column header row (hasHeaderRow false). What to look for:
 * 1. The subtitle sits on its own line under the title, smaller and in the secondary text color
 *    (nxs-table-caption-subtitle).
 * 2. Seven rows fit a 375px canvas with no sideways scroll.
 * 3. Tab reaches the hours region once and its focus ring shows on both themes.
 * 4. With no title the footer renders no hours block at all, because the caption names the region.
 *
 * Storybook has no theme toggle, so the dark story wraps the footer in .dark-mode, as
 * TableSurfaces.stories.tsx does. Every word here is story data: the library holds no copy.
 */
const meta: Meta<typeof Footer> = {
  title: "Templates/Footer",
  component: Footer,
  parameters: { layout: "fullscreen" },
  // sb-matrix pads the canvas and paints the theme's own background, so the dark story's
  // .dark-mode wrapper shows the real dark surface rather than Storybook's white.
  decorators: [
    (Story) => (
      <div className="sb-matrix">
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Footer>;

const WEEK: PHoursOfOperation = {
  header: { title: "Hours of operation", subtitle: "Holiday hours may differ" },
  days: [
    { uid: "mon", value: "monday", details: "9:00 AM to 5:00 PM" },
    { uid: "tue", value: "tuesday", details: "9:00 AM to 5:00 PM" },
    { uid: "wed", value: "wednesday", details: "9:00 AM to 5:00 PM" },
    { uid: "thu", value: "thursday", details: "9:00 AM to 8:00 PM" },
    { uid: "fri", value: "friday", details: "9:00 AM to 8:00 PM" },
    { uid: "sat", value: "saturday", details: "10:00 AM to 4:00 PM" },
    { uid: "sun", value: "sunday", details: "Closed" },
  ],
  footer: { data: "Walk ins welcome until thirty minutes before closing." },
};

const ONE_DAY: PHoursOfOperation = {
  header: { title: "Hours of operation" },
  days: [{ uid: "sat", value: "saturday", details: "10:00 AM to 2:00 PM" }],
  footer: { data: "" },
};

/** Seven days with a title, a subtitle and a footer note: the screenshot story. */
export const HoursSevenDays: Story = {
  args: { appName: "Sample Studio", hoursOfOperation: WEEK },
};

/** One day, no subtitle and an empty footer note, the shape the platform client passes. */
export const HoursOneDay: Story = {
  args: { appName: "Sample Studio", hoursOfOperation: ONE_DAY },
};

/** The seven day story on the dark theme. */
export const HoursSevenDaysDark: Story = {
  args: { appName: "Sample Studio", hoursOfOperation: WEEK },
  render: (args) => (
    <div className="dark-mode">
      <div className="sb-matrix">
        <Footer {...args} />
      </div>
    </div>
  ),
};

/** No hours: the footer draws no hours block. */
export const NoHours: Story = {
  args: { appName: "Sample Studio" },
};
