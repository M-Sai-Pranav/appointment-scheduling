import { useSelector, useDispatch } from 'react-redux';
import { setDateTime } from '../slicer/DateTimeState.js';
import { setProcessData } from '../slicer/ProcessState.js';
import TimeSlots from './TimeSlots.js';
import { useState  , useEffect} from 'react';
import { format } from 'date-fns';
import { useCalendarQuery , useFullCalendars } from '../customHooks/services.js';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { io } from "socket.io-client";

const socket = io('http://localhost:8080');

const PickupTimeDate = () => {
  const dispatch = useDispatch();
  const [fullCalendarSet, setFullCalendarSet] = useState(new Set());
  const queryClient = useQueryClient();
  const currentDateTime = useSelector((state) => state.DateTime);
  const currentLocationAddress = useSelector((state) => state.location);
  const currentProcessDate = useSelector((state) => state.process);
  const [counter, setCounter] = useState(0);
  const { t } = useTranslation();

  const handleLeft = () => {
    if (counter > 0) setCounter(counter - 1);
  };

  const handleRight = () => {
    if (counter < Object.keys(calendarGroupedByMonthAndDay).length - 1) setCounter(counter + 1);
  };


  
  const handlePrevious = () => {
    if (currentProcessDate.currentStep > 1 && !currentProcessDate.isComplete) {
      dispatch(
        setProcessData({
          ...currentProcessDate,
          currentStep: currentProcessDate.currentStep - 1,
        })
      );
    }
  };


  const { data: calendar, isError, isPending, error } = useCalendarQuery();

  const {
    data: fullCalendars,
    isPending: fullCalendarsLoading,
    isError: fullCalendarsError,
    error: fullCalendarsErrorMessage,
  } = useFullCalendars(currentLocationAddress.distributionLocationId);

useEffect(() => {
      if (fullCalendars?.fullCalendars) {
        // Store only days that are fully booked
        const fullyBookedDays = fullCalendars.fullCalendars
          .filter(item => item.totalSlots === item.fullSlots)
          .map(item => item.CalendarId);

        setFullCalendarSet(new Set(fullyBookedDays));
      }
}, [fullCalendars]);


  
useEffect(() => {
      socket.on('appointmentUpdated', async ({ distributionLocationId}) => {
        await queryClient.invalidateQueries({ queryKey: [distributionLocationId] });
      });
      return () => socket.off('appointmentUpdated');
    }, []);

  if (isPending || fullCalendarsLoading) return <span>{t('loading')}</span>;
  if (isError) return <span>{t(`${error.message}`)}</span>;
  
  const calendarGroupedByMonthAndDay = calendar.reduce((acc, { MonthName, DayName, Date, DayOfMonth, YearNumber, CalendarId }) => {
    if (!acc[MonthName]) acc[MonthName] = {};
    if (!acc[MonthName][DayName]) acc[MonthName][DayName] = [];
    acc[MonthName][DayName].push({
      Date,
      DayOfMonth,
      YearNumber,
      CalendarId
    });
    return acc;
  }, {});


  return (
    <div className="pickup-container">
  <div className="time-selection-container">
    {/* Left Column: Description */}
    <div className="description-column">
      <h3>{t('schedulePickup')}</h3>
      <p>{t('pickupDescription')}</p>

      <div className="info-section">
        <h4>{t('importantInfo')}</h4>
        <ul>
          <li>{t('appointmentsAvailable')}</li>
          <li>{t('timeslot15min')}</li>
          <li>{t('arriveOnTime')}</li>
          <li>{t('bringId')}</li>
        </ul>
      </div>

      <div className="selected-info">
        <h4>{t('selectedLocation')}</h4>
        <p id="selectedLocation">{`${currentLocationAddress?.bhhLocationName} 
              ${currentLocationAddress?.locationName} ${currentLocationAddress?.locationAddress} 
              ${currentLocationAddress?.locationCity}, ${currentLocationAddress?.locationState} 
              ${currentLocationAddress?.locationZipCode}`}</p>
        <button
          type="button"
          className="btn-secondary"
          id="backToLocationBtn"
          onClick={handlePrevious}
        >
          {t('changeLocation')}
        </button>
      </div>
    </div>

    {/* Right Column: Calendar and Time Slots */}
    <div className="calendar-timeslots-column">
      {/* Calendar Column */}
      <div className="calendar-column">
        <h3>{t('selectDate')}</h3>
        <div className="calendar-container">
          <div className="calendar-header">
            <button className="calendar-nav" id="prevWeek" onClick={handleLeft}>
              &lt;
            </button>
            <span id="currentMonth">{`${Object.keys(calendarGroupedByMonthAndDay)[counter]} ${calendar[0]?.YearNumber}`}</span>
            <button className="calendar-nav" id="nextWeek" onClick={handleRight}>
              &gt;
            </button>
          </div>
          
          <div className="calendar-grid" id="calendarGrid">
            {Object.entries(calendarGroupedByMonthAndDay[Object.keys(calendarGroupedByMonthAndDay)[counter]])?.map(([dayName, dayEntries]) => (
              <div  key={dayName}>
                <div className="calendar-day header">{t(`${dayName}`).slice(0,3)}</div>
                {dayEntries?.map((item) => {
                  const pastDate = format(new Date(item.Date), 'yyyy-MM-dd') >= format(new Date(), 'yyyy-MM-dd');
                  const isDayDisabled = fullCalendarSet.has(item.CalendarId);
  
                  return (
                    <div
                      key={item.CalendarId}
                      className={`calendar-day ${(currentDateTime.dayOfMonth === item.DayOfMonth) && pastDate ? 'selected' : ''} ${!pastDate || isDayDisabled ? 'disabled' : ''}`}
                      onClick={() => {
                        if (pastDate || !isDayDisabled) {
                          dispatch(
                            setDateTime({
                              ...currentDateTime,
                              calendarId: item.CalendarId,
                              dayOfMonth: item.DayOfMonth,
                              monthName: Object.keys(calendarGroupedByMonthAndDay)[counter],
                              yearNumber: item.YearNumber,
                              date: item.Date,
                              dayName: dayName,
                            })
                          );
                        }
                      }}
                    >
                      {item.DayOfMonth}
                    </div>
                  );
                })}
              </div>
            ))}

          </div>
        </div>
      </div>

      <TimeSlots />
    </div>
  </div>
</div>

  );
};

export default PickupTimeDate;
