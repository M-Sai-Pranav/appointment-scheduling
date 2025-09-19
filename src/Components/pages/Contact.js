import { useTranslation } from 'react-i18next';

const Contact = () => {
  const { t } = useTranslation();

  return (
    <>
      <div className="highlight-box">
        <h2>{t('contactUs')}</h2>
        <p>{t('contactDescription')}</p>
        <button className="btn-primary">{t('sendMessage')}</button>
      </div>

      <div className="highlight-box">
        <h2>{t('getInTouch')}</h2>
        <p>
          <span>{t('phone')}</span>
          <br />
          <span>{t('email')}</span>
          <br />
          <span>{t('address')}</span>
        </p>
        <button className="btn-primary">{t('visitUs')}</button>
      </div>

      <div className="highlight-box">
        <h2>{t('officeHours')}</h2>
        <p>
          <span>{t('mondayFriday')}</span>
          <br />
          <span>{t('saturday')}</span>
          <br />
          <span>{t('sunday')}</span>
        </p>
        <button className="btn-primary">{t('scheduleAppointment')}</button>
      </div>
    </>
  );
};

export default Contact;
