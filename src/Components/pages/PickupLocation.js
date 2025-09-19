import { useSelector , useDispatch } from 'react-redux';
import { setLocation } from '../slicer/Location.js';
import { clearDateTime } from '../slicer/DateTimeState.js';
import { useSkipFirstRender } from '../customHooks/useSkipFirstRender.js';
import { setProcessData } from '../slicer/ProcessState.js';
import { useLocations } from '../customHooks/services.js';
import { useTranslation } from 'react-i18next';  // <-- import useTranslation

const PickupLocation = () => {
  const dispatch = useDispatch();
  const distributionLocationId = useSelector((state)=>state.location?.distributionLocationId)
  const currentProcessDate = useSelector((state) => state.process);
  
  const {data: selectedAddress,
    isError: isAddressError, 
    isPending: isAddressLoading,
    error: addressErrorDetails
  } = useLocations();

  const { t } = useTranslation(); // <-- initialize translation

  useSkipFirstRender(()=>{
    dispatch(clearDateTime())
  },[distributionLocationId])

  if (isAddressLoading) return <span>{t('loading')}</span>;
  if (isAddressError) return <span>{t(`${addressErrorDetails.message}`)}</span>;

  const handleNext = (e) => {
    e.preventDefault();
    if (!distributionLocationId) {
      alert(t('selectPickupLocation')); // <-- translated alert
      return;
    }
  
    dispatch(setProcessData({
      ...currentProcessDate,
      currentStep: currentProcessDate.currentStep + 1
    }));
  };

  return (
    <div className="pickup-container">
      <div className="pickup-content">
        <h2>{t('selectPickupLocation')}</h2>
        <form>
          <div className="location-selection">
            {selectedAddress?.map((loc) => {
              const isSelected = distributionLocationId === loc.DistributionLocationId;

              return (
                <div
                  className={`location-option ${isSelected ? "selected" : ""}`}
                  key={loc.DistributionLocationId}>
                  <input
                      type="radio"
                      id={loc.DistributionLocationId}
                      name="location"
                      value={loc.DistributionLocationId}
                      checked={isSelected}
                      onChange={(e) => {
                        dispatch(
                          setLocation({
                            distributionLocationId: parseInt(e.target.value),
                            bhhLocationName: loc.BHHLocationName,
                            locationName: loc.LocationName,
                            locationAddress: loc.LocationAddress,
                            locationCity: loc.LocationCity,
                            locationState: loc.LocationState,
                            locationZipCode: loc.LocationZipCode,
                          })
                        );
                      }}
                    />
                  <label htmlFor={loc.DistributionLocationId}>
                    {`${loc.BHHLocationName} ${loc.LocationName} ${loc.LocationAddress} ${loc.LocationCity}, ${loc.LocationState} ${loc.LocationZipCode}`}
                  </label>
                </div>
              );
            })}
            <button type="submit" className="btn-primary" onClick={handleNext}>
              {t('nextSelectTime')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PickupLocation;
