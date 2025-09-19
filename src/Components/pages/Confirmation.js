import { useSelector, useDispatch } from "react-redux";
import { useResetState } from "../customHooks/useResetState.js";  
import { useLogout } from "../customHooks/useLogout.js";
import postData from '../postRequest/postData.js';
import { setProcessData } from '../slicer/ProcessState.js';
import { useTranslation } from 'react-i18next';

const Confirmation = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const clientId = useSelector((state) => state.user?.clientId);
  const currentBhhLocation = useSelector((state) => state.location);
  const currentDateTime = useSelector((state) => state.DateTime);
  const currentProcessDate = useSelector((state) => state.process);

  const resetAll = useLogout();
  const resetState = useResetState();

  async function sendData() {
    try {
      await postData('http://localhost:8080/makeappointment', {
        clientId,
        calendarId: currentDateTime.calendarId,
        distributionLocationId: currentBhhLocation.distributionLocationId,
        timeSlotId: currentDateTime.timeSlotId
      });

      dispatch(setProcessData({
        ...currentProcessDate,
        isComplete: true
      }));
    } catch (error) {
      console.log(error.message);
      alert(t(`${error.message}`));
      dispatch(setProcessData({
        ...currentProcessDate,
        isComplete: false
      }));
    }
  }

  return (
    <div className="pickup-container">
      <div className="confirmation-container">
        <div className="confirmation-content">
          <h2>{t('confirmYourAppointment')}</h2>
          <p className="confirmation-subtitle">{t('reviewDetails')}</p>

          <div className="appointment-details">
            <div className="detail-section">
              <h3>{t('pickupLocationIcon')}</h3>
              <div className="detail-value" id="confirmLocation">
                {currentBhhLocation.bhhLocationName} <br />
                {currentBhhLocation.locationName} <br />
                {currentBhhLocation.locationAddress} <br />
                {`${currentBhhLocation.locationCity}, ${currentBhhLocation.locationState} ${currentBhhLocation.locationZipCode}`}
              </div>
            </div>

            <div className="detail-section">
              <h3>{t('pickupDateIcon')}</h3>
              <div className="detail-value" id="confirmDate">
                {`${currentDateTime.monthName} ${currentDateTime.dayOfMonth}, ${currentDateTime.yearNumber}`}
              </div>
            </div>

            <div className="detail-section">
              <h3>{t('pickupTimeIcon')}</h3>
              <div className="detail-value" id="confirmTime">
                {currentDateTime.time}
              </div>
            </div>
          </div>

          <div className="confirmation-notes">
            <h3>{t('importantReminders')}</h3>
            <ul>
              <li>{t('arriveOnTimeReminder')}</li>
              <li>{t('bringValidId')}</li>
              <li>{t('confirmationNumber')}</li>
              <li>{t('cancelReschedule')}</li>
            </ul>
          </div>

          <div className="confirmation-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={resetState}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              className="btn-primary"
              id="confirmAppointmentBtn"
              onClick={sendData}
            >
              {t('confirmBtn')}
            </button>
          </div>
        </div>

        {currentProcessDate.isComplete && (
          <div className="modal" id="successModal">
            <div className="modal-content">
              <div className="modal-header">
                <h2>{t('appointmentConfirmed')}</h2>
              </div>
              <div className="modal-body">
                <p>{t('successMessage')}</p>
                <div className="confirmation-number">
                  <strong>
                    {t('confirmationNum')}: <span id="confirmationNumber">{`BHH-${currentDateTime.yearNumber}-${clientId || "000"}`}</span>
                  </strong>
                </div>
                <p>{t('emailSent')}</p>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={resetAll}
                >
                  {t('logout')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Confirmation;
