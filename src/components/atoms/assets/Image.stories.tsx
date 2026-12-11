import type { Meta, StoryObj } from "@storybook/react";
import Image from "./Image";

/**
 * Image is the library's one picture element. A load failure walks one ladder: `hero.url`, then
 * `fallbackSrc` once, then the neutral placeholder button. It never loops and never paints the
 * browser's broken image glyph. A missing `hero.url` goes straight to the placeholder.
 */
const meta: Meta<typeof Image> = {
  title: "Atoms/Image",
  component: Image,
  tags: ["autodocs"],
  argTypes: {
    fallbackSrc: { control: "text" },
    onImageClick: { action: "image-click" },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 480, padding: "1rem" }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Image>;

// A path no Storybook server answers, so the browser fires a real load error.
const MISSING_PICTURE = "/this-picture-does-not-exist.jpg";
const WORKING_PICTURE = "https://images.unsplash.com/photo-1517842645767-c639042777db?w=1200";

/** A picture that loads. */
export const Default: Story = {
  args: {
    hero: { url: WORKING_PICTURE, alt: "A reader with an open book" },
  },
};

/** The stored picture fails, so the fallback is drawn in its place. */
export const BrokenWithFallback: Story = {
  name: "Broken url, fallback drawn",
  args: {
    hero: { url: MISSING_PICTURE, alt: "" },
    fallbackSrc: WORKING_PICTURE,
  },
};

/** Both fail, so the placeholder ends the ladder instead of a retry loop. */
export const BrokenFallback: Story = {
  name: "Broken url and fallback, placeholder",
  args: {
    hero: { url: MISSING_PICTURE, alt: "" },
    fallbackSrc: "/this-fallback-does-not-exist.jpg",
  },
};

/** No fallback: the first failure shows the placeholder, exactly as before the prop existed. */
export const BrokenWithoutFallback: Story = {
  name: "Broken url, no fallback, placeholder",
  args: {
    hero: { url: MISSING_PICTURE, alt: "" },
  },
};
