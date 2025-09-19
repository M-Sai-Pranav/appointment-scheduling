import { useCustomQuery } from './useCustomQuery';
import { format } from "date-fns";

// Fetch time slots by date
export function useTimeSlots(currentDateTime) {
  return useCustomQuery(
    currentDateTime.date,
    { retry: 3 },
    `http://localhost:8080/timeLots?date=${format(
      new Date(currentDateTime.date),
      "yyyy-MM-dd"
    )}`
  );
}

// Fetch full time slots (availability) by calendar + location
export function useFullTimeSlots(distributionLocationId, currentDateTime) {
  return useCustomQuery(
    currentDateTime.calendarId,
    { retry: 3 },
    `http://localhost:8080/checkTimeSlot?distributionLocationId=${distributionLocationId}&calendarId=${String(
      currentDateTime.calendarId
    )}`
  );
}
// calander
export const useCalendarQuery=()=> {
    return useCustomQuery(
        'calendar',
        { retry: 3, staleTime: Infinity, refetchOnWindowFocus: false },
        'http://localhost:8080/calendar'
    );
}


export function useFullCalendars(distributionLocationId) {
  return useCustomQuery(
    distributionLocationId,
    { retry: 3 },
    `http://localhost:8080/fullDate?distributionLocationId=${distributionLocationId}`
  );
}



// Fetch distribution locations
export function useLocations() {
  return useCustomQuery(
    "location",
    {
      retry: 3,
      staleTime: Infinity,
      refetchOnWindowFocus: false,
    },
    "http://localhost:8080/BocaHelpingHandsLocation"
  );
}