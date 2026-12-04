import { useEffect, useRef, useState } from "react";
import { BurgerButton, ErrorMessages, Logo } from "@nxs-molecules";
import { Navbar } from "@nxs-organism";
import { useRequiredProps } from "@nxs-utils/hooks/useRequiredProps";
import { devWarn } from "@nxs-utils/app/devWarn";
import type { HeaderProps, MenuProp } from "nxs-navigation";

/**
 * Component - Header
 * @param logo.url string; url pointing to asset
 * @param logo.alt string; alt tag to asset
 * @param logo.title string; logo title
 * @param menu.uid string; menu item uid
 * @param menu.name string; menu item name
 * @param menu.icon string; menu item icon name
 * @param menu.alt string; menu item alt tag
 * @param menu.isAlt boolean;
 * @param menu.isToggle boolean;
 * @returns Header component
 */
const Header: React.FC<HeaderProps> = (props) => {
  const {
    menu,
    logo,
    ping,
    language,
    className,
    uniqueId,
    themeList,
    includeHome,
    layout,
    hideIcons,
    utilities,
    activePath,
    isDev,
  } = props;
  const { updateMenu, onLogoClick, handleTheme, onHomeClick } = props;
  const { errors } = useRequiredProps({ menu });
  const [isActive, setActive] = useState(false);
  const [isClose, setClose] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // updateMenu is typed as required, but a JS caller or a loosely typed wrapper can still omit it.
  // The header stays useful without it (logo, menu, theme), so warn instead of replacing it.
  const hasMenuEntries = !!menu && menu.length > 0;
  useEffect(() => {
    if (!hasMenuEntries || typeof updateMenu === "function") return;
    devWarn(
      "Header",
      "has a menu but no updateMenu, so a click on a menu entry closes the menu and navigates nowhere. Pass updateMenu={(entry) => navigate(entry.link)}.",
      { isDev }
    );
  }, [hasMenuEntries, updateMenu, isDev]);

  useEffect(() => {
    const handler = () => setClose(true);
    document.addEventListener("animationend", handler, true);
    return () => document.removeEventListener("animationend", handler, true);
  }, []);

  useEffect(() => {
    const handler = (event: MouseEvent | TouchEvent) => {
      if (headerRef.current && isActive) {
        if (!headerRef.current.contains(event.target as HTMLElement)) setActive(false);
      }
    };
    document.addEventListener("click", handler, true);
    return () => document.removeEventListener("click", handler, true);
  }, [isActive]);

  const handleClick = (e: MenuProp) => {
    setActive(!isActive);
    // Without updateMenu the click still toggles the menu; it used to throw
    // "updateMenu is not a function" from inside the library.
    if (typeof updateMenu === "function") updateMenu(e);
  };
  const handleHomeClick = () => {
    setActive(!isActive);
    if (onHomeClick) onHomeClick();
  };
  // An empty menu is a valid runtime state: public landings and minimal app pages
  // render a logo-only header. Only a genuinely absent menu prop is a developer
  // integration error worth replacing the header with a message. useRequiredProps
  // was hardened after 3.0.7 to also flag [] as "missing", so the old
  // `lightColor === "red"` gate blanked the ENTIRE header on every menu-less page.
  if (!menu) return <ErrorMessages errors={errors} component="Header" isDev={isDev} />;
  return (
    <header className={layout} id={uniqueId} ref={headerRef}>
      {logo && <Logo hero={logo} label={logo.title} onLogoClick={onLogoClick} />}
      {menu.length > 0 && (
        <>
          <nav className="primary-navigation" aria-label="Primary">
            <Navbar
              show={{ isActive, isClose }}
              menu={menu}
              click={handleClick}
              handleTheme={handleTheme}
              language={language}
              themeList={themeList}
              className={className}
              hideIcons={hideIcons}
              active={className}
              activePath={activePath}
              includeHome={includeHome}
              onHomeClick={handleHomeClick}
            />
          </nav>
          <nav className="mobile-navigation" aria-label="Mobile" id="mobile-navigation">
            <BurgerButton
              isBurger={isActive}
              onClick={() => setActive(!isActive)}
              ping={ping}
              controls="mobile-navigation"
            />
            <Navbar
              show={{ isActive, isClose }}
              menu={menu}
              click={handleClick}
              hideIcons={hideIcons}
              language={language}
              themeList={themeList}
              active={className}
              activePath={activePath}
              className={`alt-${className}`}
              includeHome={includeHome}
              onHomeClick={handleHomeClick}
              handleTheme={handleTheme}
            />
          </nav>
        </>
      )}
      {utilities && <div className="header-utilities">{utilities}</div>}
    </header>
  );
};

export default Header;
