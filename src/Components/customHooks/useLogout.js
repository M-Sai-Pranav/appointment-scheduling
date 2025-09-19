// useReset.js
import { useDispatch } from 'react-redux';
import { clearUser } from '../slicer/UserInfo.js';
import { clearLocation } from '../slicer/Location.js';
import { clearDateTime } from '../slicer/DateTimeState.js';
import { clearProcessData } from '../slicer/ProcessState.js';

export const useLogout = () => {
const dispatch = useDispatch();
  
  return () => {
    // Clear Redux state
    dispatch(clearUser());
    dispatch(clearProcessData())
    dispatch(clearLocation())
    dispatch(clearDateTime())
    sessionStorage.clear()
    
    
  };

};