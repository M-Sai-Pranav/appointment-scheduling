import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    calendarId: null,
    timeSlotId: null,
    dayOfMonth: null,
    date: null,
    monthName: null, 
    yearNumber: null,
    time: null,
    dayName: null,
};

const DateTimeSlice = createSlice({
    name: 'DateTime',
    initialState,
    reducers: {
        setDateTime: (state, action) => {
            state.calendarId = action.payload.calendarId
            state.timeSlotId = action.payload.timeSlotId
            state.dayOfMonth = action.payload.dayOfMonth
            state.date = action.payload.date
            state.monthName = action.payload.monthName
            state.yearNumber = action.payload.yearNumber
            state.time = action.payload.time
            state.dayName = action.payload.dayName
        },
        clearDateTime: (state) => {
            state.calendarId = null
            state.timeSlotId = null
            state.dayOfMonth = null
            state.date = null
            state.monthName = null
            state.yearNumber = null
            state.time = null
            state.dayName = null
        }
    }
})

export const { setDateTime, clearDateTime } = DateTimeSlice.actions
export default DateTimeSlice.reducer