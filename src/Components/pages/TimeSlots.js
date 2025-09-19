import { format, parse } from 'date-fns';
import { useEffect, useState } from 'react';
import { io } from "socket.io-client";
import { useQueryClient } from '@tanstack/react-query';
import { useSelector, useDispatch } from "react-redux";
import { setDateTime } from '../slicer/DateTimeState.js';
import { useSkipFirstRender } from '../customHooks/useSkipFirstRender.js';
import { setProcessData } from '../slicer/ProcessState.js';
import { useTimeSlots, useFullTimeSlots } from '../customHooks/services.js';
import { useTranslation } from 'react-i18next';

const socket = io('http://localhost:8080');

const TimeSlots = () => {
  const [fullSlots, setFullSlots] = useState(new Set());
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const distributionLocationId = useSelector((state) => state.location?.distributionLocationId);
  const currentDateTime = useSelector((state) => state.DateTime);
  const currentProcessDate = useSelector((state) => state.process);
  const { t } = useTranslation();

  const [openSections, setOpenSections] = useState({ morning: false, afternoon: false });

  const toggleSection = (section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  }

  const handleNext = () => { 
    if (!currentDateTime.calendarId) {
      alert(t('selectDateFirst'));
      return;
    }

    else if (!currentDateTime.timeSlotId  ){
      alert(t('selectTimeFirst'));
      return;

    }

    dispatch(setProcessData({
      ...currentProcessDate,
      currentStep: currentProcessDate.currentStep + 1
    }));
  };

  const { data: timeslots, isError, isPending, error } = useTimeSlots(currentDateTime);

  const isToday = format(new Date(), 'yyyy-MM-dd') === format(new Date(currentDateTime.date), 'yyyy-MM-dd');

  const { data: fullTimeSlots, isPending: fullTimeSlotsLoading, isError: fullTimeSlotsError, error: fullTimeSlotsErrorMessage } =
    useFullTimeSlots(distributionLocationId, currentDateTime);

  useEffect(() => {
    if (fullTimeSlots) {
      setFullSlots(new Set(fullTimeSlots.map(item => item.TimeSlotId)));
    }
  }, [fullTimeSlots]);

  useSkipFirstRender(() => {
    dispatch(setDateTime({ ...currentDateTime, timeSlotId: null, time: null }));
  }, [currentDateTime.calendarId]);

  useEffect(() => {
    socket.on('appointmentUpdated', async ({ calendarId }) => {
      await queryClient.invalidateQueries({ queryKey: [calendarId] });
    });
    return () => socket.off('appointmentUpdated');
  }, []);

  const renderTimeSlots = (slots) => {
    if (isPending || fullTimeSlotsLoading) return <span>{t('loading')}</span>;
    if (isError || fullTimeSlotsError) {
      const errorMessage = error?.message || fullTimeSlotsErrorMessage?.message;
      return <span>{t(`${errorMessage}`)}</span>;
    }

    return slots?.map(slot => {
      let isDisabled = false;
      if (isToday) {
        const endTime = parse(slot.TimeSlotName.split('-')[1]?.replace(/\s+/g, ''), 'h:mma', new Date());
        if (endTime <= new Date()) isDisabled = true;
      }
      const isFull = fullSlots.has(slot.TimeSlotId);

      return (
        <div
          key={slot.TimeSlotId}
          className={`time-slot ${
            currentDateTime.timeSlotId === slot.TimeSlotId && !(isDisabled || isFull) ? 'selected' : ''
          } ${isDisabled || isFull ? 'unavailable' : ''}`}
          onClick={() => {
            if (!isDisabled && !isFull) {
              dispatch(setDateTime({
                ...currentDateTime,
                timeSlotId: parseInt(slot.TimeSlotId),
                time: slot.TimeSlotName
              }));
            }
          }}
        >
          {slot.TimeSlotName}
        </div>
      );
    });
  };

  return (
    <div className="timeslots-column">
      <h3>{t("availableTimes")}</h3>
      <div className="date-display">
        <p id="selectedDate">
          {currentDateTime.date
            ? `${currentDateTime.dayName}, ${currentDateTime.monthName} ${currentDateTime.dayOfMonth}, ${currentDateTime.yearNumber}`
            : t('selectDateFirst')}
        </p>
      </div>

      <div className="time-sections">
        <div className="time-section">
          <h4 className="collapsible-header" onClick={() => toggleSection('morning')}>
            {t("morning")} <span className="collapse-icon">{openSections.morning ? '-' : '+'}</span>
          </h4>
          <div id="morningSlots" className={`collapsible-content ${!openSections.morning ? 'collapsed' : ''}`}>
            <ul>{renderTimeSlots(timeslots?.slice(0, 12))}</ul>
          </div>
        </div>

        <div className="time-section">
          <h4 className="collapsible-header" onClick={() => toggleSection('afternoon')}>
            {t("afternoon")} <span className="collapse-icon">{openSections.afternoon ? '-' : '+'}</span>
          </h4>
          <div id="afternoonSlots" className={`collapsible-content ${!openSections.afternoon ? 'collapsed' : ''}`}>
            <ul>{renderTimeSlots(timeslots?.slice(12))}</ul>
          </div>
        </div>
      </div>

      <button type="button" className="btn-primary" id="confirmTimeBtn" onClick={handleNext}>
        {t("nextConfirm")}
      </button>
    </div>
  );
};

export default TimeSlots;
