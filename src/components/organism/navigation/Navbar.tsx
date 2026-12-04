import { ListItem } from "@nxs-molecules";
import type { NavbarProps } from "nxs-navigation";
import ThemeMenu from "@nxs-molecules/navigation/ThemeMenu";

const Navbar: React.FC<NavbarProps> = (props) => {
  const { show, menu, className, themeList, active, activePath, includeHome, hideIcons } = props;
  const { handleTheme, click, onHomeClick } = props;

  return (
    <ul
      className={`navigation${className ? ` ${className}` : ""}`}
      data-state={show.isActive ? "open" : show.isClose ? "closing" : "close"}
    >
      {menu.map((m) => (
        <ListItem
          // menuId is optional on MenuProp and the Header docs make `name` the only required field,
          // so a menu built to the docs has no menuId; name is the fallback key.
          key={m.menuId ?? m.name}
          hideIcons={hideIcons}
          className={className}
          item={m}
          activePath={activePath}
          handleClick={() => click(m)}
        />
      ))}
      {includeHome && (
        <ListItem hideIcons={hideIcons} handleClick={onHomeClick} className="nav-btn nav-order-1" activePath={activePath} />
      )}
      {themeList && (
        <ThemeMenu active={active} list={themeList} className={className} handleChange={handleTheme} name="theme" />
      )}
    </ul>
  );
};

export default Navbar;
