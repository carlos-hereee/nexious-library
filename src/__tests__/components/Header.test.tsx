import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import Header from "@nxs-template/Header";
import type { MenuProp } from "nxs-navigation";
import { resetDevWarnings } from "@nxs-utils/app/devWarn";

const logo = { url: "/logo.svg", title: "Acme", alt: "Acme brand" };
const menu: MenuProp[] = [{ name: "Home", link: "/", icon: "home" }];

describe("Header", () => {
  // Regression: useRequiredProps was hardened after 3.0.7 to flag an empty array
  // as "missing". The header gated its whole render on that, so any menu-less page
  // (public landing, minimal app, initial load) rendered an error block instead of
  // the header chrome. An empty menu must still render the <header> with its logo.
  it("renders the header chrome with an EMPTY menu (no nav, but logo stays)", () => {
    render(<Header menu={[]} logo={logo} updateMenu={jest.fn()} />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /acme/i })).toBeInTheDocument();
    // No menu items means no navigation landmarks are drawn.
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("renders the primary and mobile nav when the menu has items", () => {
    render(<Header menu={menu} logo={logo} updateMenu={jest.fn()} />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Mobile" })).toBeInTheDocument();
  });

  it("renders pass-through utilities alongside the header", () => {
    render(<Header menu={[]} logo={logo} updateMenu={jest.fn()} utilities={<button type="button">Account</button>} />);

    expect(screen.getByRole("button", { name: "Account" })).toBeInTheDocument();
  });
});

describe("Header without updateMenu", () => {
  // updateMenu is typed as required, but a JS caller can omit it. The header must still render
  // and a click must not throw "updateMenu is not a function" from inside the library.
  it("renders, survives a click on an entry, and warns once", () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
    // @ts-expect-error deliberately omitting the required callback, which is the case under test
    render(<Header menu={menu} logo={logo} />);
    const entry = screen.getAllByText("Home")[0];

    expect(() => fireEvent.click(entry)).not.toThrow();
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      "[nexious-library] <Header> has a menu but no updateMenu, so a click on a menu entry closes the menu and navigates nowhere. Pass updateMenu={(entry) => navigate(entry.link)}."
    );
    warnSpy.mockRestore();
    resetDevWarnings();
  });
});
