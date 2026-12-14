import { useContext, useRef, useState } from "react";
import { Link } from "react-router-dom";
import styles from "@/styles/Navbar/Navbar.module.css";
import NavbarCart from "@/components/Cart/NavbarCart";
import NavbarSettings from "./NavbarSettings";
import useMediaQuery from "@/hooks/useMediaQuery";
import NavbarBtn from "./NavbarBtn";
import { useAuth } from "@/context/AuthContext";

// icons
import closeMenuIcon from "@/assets/images/icons/close-icon-white.svg";
import darkCloseMenuIcon from "@/assets/images/icons/close_20dp_121212_FILL0_wght400_GRAD0_opsz20.svg";
import hamburgerMenuIcon from "@/assets/images/icons/menu_16px-white.svg";
import darkHamburgerMenuIcon from "@/assets/images/icons/menu_20dp_121212_FILL0_wght400_GRAD0_opsz20.svg";
import rightArrowWhite from "@/assets/images/icons/right_angle_bracket_white_16px.svg";
import rightArrow from "@/assets/images/icons/chevron_right_20dp_121212_FILL0_wght400_GRAD0_opsz20.svg";
import loginIcon from "@/assets/images/icons/login_black.svg";
import orderIcon from "@/assets/images/icons/order-icon.svg";
import homeIcon from "@/assets/images/icons/home-icon-black.svg";
import aboutIcon from "@/assets/images/icons/about-icon-black.svg";
import shopIcon from "@/assets/images/icons/shop-icon-black.svg";
import loginIconWhite from "@/assets/images/icons/login_20dp_FFFFFF_FILL0_wght400_GRAD0_opsz20.svg";
import orderIconWhite from "@/assets/images/icons/order-icon-white.svg";
import logoutIconWhite from "@/assets/images/icons/logout_white.svg";
import logoutIcon from "@/assets/images/icons/logout_black.svg";
import homeIconWhite from "@/assets/images/icons/home-icon-white.svg";
import aboutIconWhite from "@/assets/images/icons/about-icon-white.svg";
import shopIconWhite from "@/assets/images/icons/shop-icon-white.svg";
import lightModeIcon from "@/assets/images/icons/light_mode_20dp_000000_FILL0_wght400_GRAD0_opsz20.svg";
import darkModeIcon from "@/assets/images/icons/dark_mode_20dp_F3F4F6_FILL0_wght400_GRAD0_opsz20.svg";
import deleteAccIcon from "@/assets/images/icons/delete_icon_16px_red.svg";
import useClickOutside from "@/hooks/useClickOutside";
import ProfileLink from "../ProfileLink";
import { useTheme } from "@/context/ThemeContext";

const Navbar = () => {
  const isMobile = useMediaQuery("(max-width: 850px)");
  const isDesktop = !isMobile;
  const [isActive, setIsActive] = useState(false);
  const { user, logout, deleteAccount } = useAuth();
  const mobileMenuRef = useRef(null);
  const { setTheme, theme } = useTheme();

  useClickOutside(setIsActive, mobileMenuRef);

  function handleMenuClick() {
    if (isActive) {
      setIsActive(false);
    } else {
      setIsActive(true);
    }
  }

  function handleThemeToggle() {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }

  console.log(theme);

  return (
    <nav>
      <div id={styles.navbar}>
        {isMobile && (
          <div className={styles.leftSideMobile}>
            <div
              ref={mobileMenuRef}
              className={styles.mainNavMenuMobile}
              onClick={handleMenuClick}
            >
              <div
                className={
                  isActive ? styles.mainNavLstOpened : styles.mainNavLstClosed
                }
              >
                <div className={styles.closeMenuIconBox}>
                  {user && <ProfileLink />}
                  <img
                    className={styles.closeMenuIcon}
                    src={theme === "light" ? darkCloseMenuIcon : closeMenuIcon}
                    onClick={handleMenuClick}
                    alt="menu_close_icon"
                  ></img>
                </div>
                <Link to="/home">
                  <div className={styles.mainNavLnkBoxMobile}>
                    <div className={styles.iconAndNameMenu}>
                      <img src={theme === "light" ? homeIcon : homeIconWhite} />
                      <p>Home</p>
                    </div>
                    <img
                      src={theme === "light" ? rightArrow : rightArrowWhite}
                    />
                  </div>
                </Link>
                <Link to="/shop">
                  <div className={styles.mainNavLnkBoxMobile}>
                    <div className={styles.iconAndNameMenu}>
                      <img src={theme === "light" ? shopIcon : shopIconWhite} />
                      <p>Shop</p>
                    </div>
                    <img
                      src={theme === "light" ? rightArrow : rightArrowWhite}
                    />
                  </div>
                </Link>
                {user && (
                  <Link to="/orders">
                    <div className={styles.mainNavLnkBoxMobile}>
                      <div className={styles.iconAndNameMenu}>
                        <img
                          src={theme === "light" ? orderIcon : orderIconWhite}
                        />
                        <p>My Orders</p>
                      </div>
                      <img
                        src={theme === "light" ? rightArrow : rightArrowWhite}
                      />
                    </div>
                  </Link>
                )}
                <Link to="/about">
                  <div className={styles.mainNavLnkBoxMobile}>
                    <div className={styles.iconAndNameMenu}>
                      <img
                        src={theme === "light" ? aboutIcon : aboutIconWhite}
                      />
                      <p>About</p>
                    </div>
                    <img
                      src={theme === "light" ? rightArrow : rightArrowWhite}
                    />
                  </div>
                </Link>
                <hr />
                {!user && (
                  <Link to="login">
                    <div className={styles.mainNavLnkBoxMobile}>
                      <div className={styles.iconAndNameMenu}>
                        <img
                          src={theme === "light" ? loginIcon : loginIconWhite}
                        />
                        <p>Login</p>
                      </div>
                      <img
                        src={theme === "light" ? rightArrow : rightArrowWhite}
                      />
                    </div>
                  </Link>
                )}
                {user && (
                  <div className={styles.mainNavLnkBoxMobile} onClick={logout}>
                    <div className={styles.iconAndNameMenu}>
                      <img
                        src={theme === "light" ? logoutIcon : logoutIconWhite}
                      />
                      <p>Logout</p>
                    </div>
                    <img
                      src={theme === "light" ? rightArrow : rightArrowWhite}
                    />
                  </div>
                )}
                {user && (
                  <div
                    className={styles.mainNavLnkBoxMobile}
                    onClick={deleteAccount}
                  >
                    <div className={styles.iconAndNameMenu}>
                      <img src={deleteAccIcon} />
                      <p>Delete Account</p>
                    </div>
                    <img
                      src={theme === "light" ? rightArrow : rightArrowWhite}
                    />
                  </div>
                )}
              </div>
              <div className={styles.OpenMenuIconBox} onClick={handleMenuClick}>
                <img
                  className={styles.openMenuIcon}
                  src={
                    theme === "light"
                      ? darkHamburgerMenuIcon
                      : hamburgerMenuIcon
                  }
                  alt="menu_icon"
                />
              </div>
            </div>
            <Link to={"/home"} id={styles.logoMobile}>
              <h1>Shop Site</h1>
            </Link>
          </div>
        )}

        {isDesktop && (
          <Link to={"/home"} id={styles.logo}>
            <h1>Shop Site</h1>
          </Link>
        )}

        <div className={styles.rightContainer}>
          {isDesktop && (
            <NavbarBtn
              icon={theme === "light" ? homeIcon : homeIconWhite}
              name="Home"
              path="/home"
            />
          )}
          {isDesktop && (
            <NavbarBtn
              icon={theme === "light" ? shopIcon : shopIconWhite}
              name="Shop"
              path="/shop"
            />
          )}

          {isDesktop && (
            <NavbarBtn
              icon={theme === "light" ? aboutIcon : aboutIconWhite}
              name="About"
              path="/about"
            />
          )}

          {user && isDesktop && (
            <NavbarBtn
              icon={theme === "light" ? orderIcon : orderIconWhite}
              name="My Orders"
              path="/orders"
            />
          )}

          {!user && isDesktop && (
            <NavbarBtn
              icon={theme === "light" ? loginIcon : loginIconWhite}
              name="Login"
              path="/login"
            />
          )}

          <div className={styles.lightModeSwitch} onClick={handleThemeToggle}>
            <img
              className={styles.lightModeIcon}
              src={lightModeIcon}
              style={{
                backgroundColor:
                  theme === "light" ? "var(--bg-main)" : "var(--text-main)",
              }}
              alt="light mode"
            />
            <img
              className={styles.darkModeIcon}
              src={darkModeIcon}
              style={{
                backgroundColor:
                  theme === "light" ? "var(--text-main)" : "var(--bg-main)",
              }}
              alt="dark mode"
            />
          </div>

          <NavbarCart />
          {user && isDesktop && <NavbarSettings />}

          {user && isDesktop && <ProfileLink />}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
