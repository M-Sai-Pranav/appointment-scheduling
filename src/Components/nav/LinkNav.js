import { Outlet, Link } from "react-router-dom";
import logo from "../../images/logo.png";
import { useTranslation } from 'react-i18next'; 

const LinkNav = () => {
  const { t, i18n } = useTranslation();

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  return (
    <>
      {/* Banner */}
      <div className="banner">
        <span className="banner-brand">
          <img src={logo} alt={t("siteName")} className="banner-logo" />
          <span>{t("siteName")}</span>
        </span>
      </div>

      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-links">
          {/* <Link to="/">{t("home")}</Link>
          <Link to="/about">{t("about")}</Link> */}
          <Link to="/contact">{t("contact")}</Link>
        </div>

        <div className="navbar-right">
          <div className="language-switcher">
            <select 
              id="languageSelect" 
              onChange={(e) => changeLanguage(e.target.value)} 
              value={i18n.language} // keep select synced with current language
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="ht">Kreyòl</option>
              <option value="pt">Português</option>
            </select>
          </div>
          <Link to="/" className="btn-login">{t("login")}</Link>
        </div>
      </nav>

      {/* React Router Outlet */}
      <Outlet />
    </>
  );
};

export default LinkNav;
