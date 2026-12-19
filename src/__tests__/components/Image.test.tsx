// Pins the Image atom's load failure ladder (2026-12 item 461, D11): hero.url, then fallbackSrc
// once, then the placeholder button, never a loop; and a caller that passes no fallbackSrc keeps
// the exact behavior it had before the prop existed. Hero is covered for forwarding the prop.
import { fireEvent, render, screen } from "@testing-library/react";
import Image from "@nxs-atoms/assets/Image";
import Hero from "@nxs-molecules/assets/Hero";

const STORED = "/uploads/hero-gone.jpg";
const STOCK = "/unsplash/general-hero.jpg";
const hero = { url: STORED, alt: "" };

const picture = (container: HTMLElement) => container.querySelector("img");
const placeholder = () => screen.queryByRole("button", { name: "No image available" });

describe("Image with no fallbackSrc (unchanged behavior)", () => {
  it("draws hero.url", () => {
    const { container } = render(<Image hero={hero} />);
    expect(picture(container)).toHaveAttribute("src", STORED);
    expect(placeholder()).toBeNull();
  });

  it("shows the placeholder after the first load failure", () => {
    const { container } = render(<Image hero={hero} />);
    fireEvent.error(picture(container) as HTMLImageElement);
    expect(picture(container)).toBeNull();
    expect(placeholder()).toBeInTheDocument();
    expect(placeholder()).toBeDisabled();
  });

  it("shows the placeholder straight away when there is no url", () => {
    const { container } = render(<Image hero={{ url: "", alt: "" }} fallbackSrc={STOCK} />);
    expect(picture(container)).toBeNull();
    expect(placeholder()).toBeInTheDocument();
  });
});

describe("Image with a fallbackSrc", () => {
  it("swaps to fallbackSrc on the first failure", () => {
    const { container } = render(<Image hero={hero} fallbackSrc={STOCK} />);
    fireEvent.error(picture(container) as HTMLImageElement);
    expect(picture(container)).toHaveAttribute("src", STOCK);
    expect(placeholder()).toBeNull();
  });

  it("ends on the placeholder when the fallback fails too, and never loops", () => {
    const { container } = render(<Image hero={hero} fallbackSrc={STOCK} />);
    fireEvent.error(picture(container) as HTMLImageElement);
    fireEvent.error(picture(container) as HTMLImageElement);
    expect(picture(container)).toBeNull();
    expect(placeholder()).toBeInTheDocument();
  });

  it("treats a fallback equal to the failed url as no fallback", () => {
    const { container } = render(<Image hero={hero} fallbackSrc={STORED} />);
    fireEvent.error(picture(container) as HTMLImageElement);
    expect(picture(container)).toBeNull();
    expect(placeholder()).toBeInTheDocument();
  });

  it("starts over at hero.url when the url changes after a failure", () => {
    const { container, rerender } = render(<Image hero={hero} fallbackSrc={STOCK} />);
    fireEvent.error(picture(container) as HTMLImageElement);
    fireEvent.error(picture(container) as HTMLImageElement);
    rerender(<Image hero={{ url: "/uploads/hero-new.jpg", alt: "" }} fallbackSrc={STOCK} />);
    expect(picture(container)).toHaveAttribute("src", "/uploads/hero-new.jpg");
  });

  it("reports the fallback's load to onImageLoad", () => {
    const onImageLoad = jest.fn();
    const { container } = render(<Image hero={hero} fallbackSrc={STOCK} onImageLoad={onImageLoad} />);
    fireEvent.error(picture(container) as HTMLImageElement);
    fireEvent.load(picture(container) as HTMLImageElement);
    expect(onImageLoad).toHaveBeenCalledTimes(1);
  });
});

describe("Hero forwards fallbackSrc", () => {
  it("swaps the inner Image to the fallback on a failure", () => {
    const { container } = render(<Hero hero={hero} fallbackSrc={STOCK} />);
    fireEvent.error(picture(container) as HTMLImageElement);
    expect(picture(container)).toHaveAttribute("src", STOCK);
  });
});
