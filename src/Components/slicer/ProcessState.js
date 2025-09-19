import { createSlice } from "@reduxjs/toolkit";

const initialProcessData = {
  currentStep: 1,
  isComplete: false,
};

const processDataSlicer = createSlice({
  name: 'process',
  initialState: initialProcessData, 
  reducers: {
    setProcessData: (state, action) => {
      state.currentStep = action.payload.currentStep;
      state.isComplete = action.payload.isComplete;
    },
    clearProcessData: (state) => { 
      state.currentStep = 1;
      state.isComplete = false;
    }
  }
});

export const { setProcessData, clearProcessData } = processDataSlicer.actions;
export default processDataSlicer.reducer;