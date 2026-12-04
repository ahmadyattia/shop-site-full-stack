import { useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import styles from "@/styles/Navbar/Settings/NavbarSettings.module.css";
import useClickOutside from "@/hooks/useClickOutside";
import settingsIcon from "@/assets/images/icons/settings.svg";
import darkSettingsIcon from "@/assets/images/icons/settings_20dp_121212_FILL0_wght400_GRAD0_opsz20.svg";
import logoutIcon from "@/assets/images/icons/logout_black.svg";
import logoutIconWhite from "@/assets/images/icons/logout_white.svg";
import deleteAccIconRed from "@/assets/images/icons/delete_icon_16px_red.svg";
import { useTheme } from "@/context/ThemeContext";

const NavbarSettings = () => {
  const { user, logout, deleteAccount } = useAuth();
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const settingsRef = useRef(null);

  // close menu when clicking away from it
  useClickOutside(setIsOpen, settingsRef);

  function handleToggle() {
    if (!isOpen) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }

  return (
    <div
      className={styles.settingsContainer}
      onClick={handleToggle}
      ref={settingsRef}
    >
      <div
        className={styles.settingsIconContainer}
        title="Settings"
        onClick={handleToggle}
      >
        <img
          className={styles.settingsIcon}
          src={theme === "light" ? darkSettingsIcon : settingsIcon}
          alt=""
        />
      </div>
      {isOpen && user && (
        <div className={styles.settingsDropdown}>
          <h2 id={styles.settingsHead}>Settings</h2>
          <ul>
            <div className={styles.liContainer}>
              <li>
                <button className={styles.flexContainer} onClick={logout}>
                  <img
                    className={styles.logoutIcon}
                    src={theme === "light" ? logoutIcon : logoutIconWhite}
                    alt=""
                    aria-hidden="true"
                  />
                  <span>Logout</span>
                </button>
              </li>
            </div>
            <hr />

            <div className={styles.liContainer}>
              <li>
                <button
                  className={styles.flexContainer}
                  onClick={deleteAccount}
                >
                  <img
                    className={styles.deleteAccIcon}
                    src={deleteAccIconRed}
                    alt=""
                    aria-hidden="true"
                  />
                  <span>Delete Account</span>
                </button>
              </li>
            </div>
          </ul>
        </div>
      )}
    </div>
  );
};

export default NavbarSettings;
