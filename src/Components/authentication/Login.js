import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import postData from '../postRequest/postData.js';
import { useDispatch } from "react-redux";
import { setUser } from "../slicer/UserInfo.js";
import { useAuth } from "../protectedRoute/isAuth.js";
import { useSkipFirstRender } from '../customHooks/useSkipFirstRender.js';
import { InputMask } from 'primereact/inputmask';
import { useTranslation } from 'react-i18next';

const schema = (t)=> z.object({
  clientId: z.string().nonempty(t("idRequired")),
  phoneNumber: z.string().nonempty(t("validPhoneNumber")),
});

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema(t))
  });

  const isAuthorized = useAuth(); // custom hook to check auth status
  useSkipFirstRender(() => {
    if (isAuthorized === true) {
      navigate("/appointment", { replace: true });
    }
  }, [isAuthorized, navigate]);

  const onSubmit = async (data) => {
    try {
      const verification = await postData('http://localhost:8080/login', data);
      if (verification?.name && verification?.clientId) {
        dispatch(setUser({
          username: verification.name,
          clientId: verification.clientId,
          email: verification.email,
          authToken: verification.accesstoken
        }));
        navigate("/appointment", { replace: true });
      } else {
        console.error("Invalid response:", verification);
      }
    } catch (error) {

      setError('root', {
        message: error.message || t("loginFailed"),
        code:error.code,
      });
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>{t("clientLogin")}</h2>
        <form id="loginForm" onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label htmlFor='clientId'>{t("clientIdLabel")}</label>
            <input
              {...register("clientId")}
              id='clientId'
              name="clientId"
              placeholder={t("clientIdPlaceholder")}
              type="text"
            />
            {errors.clientId && (<div style={{ color: 'red', fontSize: '15px' }}>{errors.clientId.message}</div>)}
          </div>
          <div className="form-group">
            <label htmlFor='phoneNumber'>{t("phoneNumberLabel")}</label>
            <InputMask
              {...register("phoneNumber")}
              id="phoneNumber"
              name="phoneNumber"
              mask="(999) 999-9999"
              placeholder={t("phoneNumberPlaceholder")}
            />
            {errors.phoneNumber && (<div style={{ color: 'red', fontSize: '15px' }}>{errors.phoneNumber.message}</div>)}
          </div>
          <input
            className="btn-primary"
            disabled={isSubmitting}
            type='submit'
            value={isSubmitting ? t("loading") : t("loginBtn")}
          />
          
          
         {errors.root && (() => {
          if (errors.root.code === "NO_BAGS_REMAINING") {
            const name = errors.root.message.split(" ")[0]
            const message = errors.root.message.split(" ").slice(1).join(" ")
             
              return <div className="message error">{name +' '+ t(message)}</div>;
          } else {
              return <div className="message error">{t(errors.root.message)}</div>;
          }
      })()}

        </form>
      </div>

      <div className="info-box">
        <h3>{t("needHelp")}</h3>
        <p>{t("loginHelpText")}</p>
        <Link to="/contact" className="btn-signup">{t("contactUs")}</Link>
      </div>
    </div>
  )
}

export default Login;
