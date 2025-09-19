// useReset.js
import { useDispatch } from 'react-redux';
import { clearLocation } from '../slicer/Location.js';
import { clearDateTime } from '../slicer/DateTimeState.js';
import { clearProcessData } from '../slicer/ProcessState.js';

export const useResetState = () => {
const dispatch = useDispatch();
  
  return () => {
    // Clear Redux state
    dispatch(clearProcessData())
    dispatch(clearLocation())
    dispatch(clearDateTime())

    
    
  };

};