import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from 'redux-persist';
import storageSession from 'redux-persist/lib/storage/session.js';
import { combineReducers } from "@reduxjs/toolkit";
import userReducer from '../slicer/UserInfo.js';
import locationReducer from '../slicer/Location.js';
import DateTimeReducer from '../slicer/DateTimeState.js';
import processReducer from '../slicer/ProcessState.js';

const persistConfig = {
  key: 'root',
  storage: storageSession, 
}

const rootReducer = combineReducers({
  user: userReducer,
  location: locationReducer,
  DateTime: DateTimeReducer,
  process: processReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    })
});

export const persistor = persistStore(store);