import { createSlice } from "@reduxjs/toolkit"

const initialLocationData = {
    distributionLocationId: null,
    bhhLocationName: null,
    locationName: null,
    locationAddress: null,
    locationCity: null,
    locationState: null,
    locationZipCode: null,
}

const locationSlice = createSlice({
    name: 'location',
    initialState: initialLocationData,
    reducers: {
        setLocation: (state, action) => {
            state.distributionLocationId = action.payload.distributionLocationId
            state.bhhLocationName = action.payload.bhhLocationName
            state.locationName = action.payload.locationName
            state.locationAddress = action.payload.locationAddress
            state.locationCity = action.payload.locationCity
            state.locationState = action.payload.locationState
            state.locationZipCode = action.payload.locationZipCode
        },
        clearLocation: (state) => {
            state.distributionLocationId = null
            state.bhhLocationName = null
            state.locationName = null
            state.locationAddress = null
            state.locationCity = null
            state.LocationState = null
            state.locationZipCode = null
        }
    }
})

export const { setLocation, clearLocation } = locationSlice.actions
export default locationSlice.reducer