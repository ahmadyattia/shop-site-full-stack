import { useLocation, Link } from "react-router-dom";
import styles from "@/styles/Breadcrumbs.module.css";
import rightBracketIconWhite from "@/assets/images/icons/right_angle_bracket_white_16px.svg";
import rightBracketIcon from "@/assets/images/icons/chevron_right_20dp_121212_FILL0_wght400_GRAD0_opsz20.svg";
import { useTheme } from "@/context/ThemeContext";

const Breadcrumbs = () => {
  const { theme } = useTheme();
  const location = useLocation();
  const pathnames = location.pathname.split("/").filter((x) => x);

  // define a regex pattern that matches the product id
  // for the purpose of omitting the product id from breadcrumbs
  const isProductId = (segment: string) => /^-[A-Za-z0-9_-]{19}$/.test(segment);

  // omitting product id from breadcrumbs
  const breadcrumbs = pathnames.filter((path) => {
    return !isProductId(path);
  });

  // no breadcrumbs on home page
  if (location.pathname === "/" || location.pathname === "/home") return null;

  return (
    <nav>
      <ol id={styles.breadcrumbs}>
        {breadcrumbs.map((value, index) => {
          const isLast = index === breadcrumbs.length - 1;
          const to = `/${pathnames.slice(0, index + 1).join("/")}`;

          return (
            <li key={index} className={styles.flexContainer}>
              {/* Only show arrow icons starting from the second item */}
              {index > 0 && (
                <img
                  className={styles.arrowIcon}
                  src={
                    theme === "light" ? rightBracketIcon : rightBracketIconWhite
                  }
                />
              )}

              {isLast ? (
                <span key={to}>{value}</span>
              ) : (
                <Link to={to} className={styles.breadcrumbLinks}>
                  {value}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
