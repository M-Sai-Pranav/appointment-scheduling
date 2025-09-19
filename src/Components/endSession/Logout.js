import { useNavigate } from "react-router-dom";
import { Outlet } from "react-router-dom";
import { useLogout } from "../customHooks/useLogout";
import { useTranslation } from "react-i18next"; // import translation hook

const Logout = () => {
  const navigate = useNavigate();
  const resetAll = useLogout(); // get the reset function from hook
  const { t } = useTranslation(); // initialize translation

  const handleClick = () => {
    resetAll(); // actually reset all state + clear sessionStorage
    navigate('/', { replace: true });
  };

  return (
    <>
      <div className='header'> 
        <h1 className='header-right'>Pantry Scheduler</h1>
        <div className='header-left'>   

          <button className="btn-logout" onClick={handleClick}>
            {t('logout')} {/* translation key */}
          </button>
        </div>
      </div>
      <Outlet />
    </>
  );
}

export default Logout;
