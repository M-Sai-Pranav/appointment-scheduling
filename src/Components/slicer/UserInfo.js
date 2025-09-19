import { createSlice } from "@reduxjs/toolkit"


// 1️⃣ Initial state
const initialState = {
  username: null,
  clientId: null,
  email: null,
  authToken: null,
};

// 2️⃣ Create the slice
const userSlice = createSlice({
  name: "user",
  initialState,
  
  reducers: {
    setUser: (state, action) => {
      state.username = action.payload.username;
      state.clientId = action.payload.clientId;
      state.email = action.payload.email;
      state.authToken = action.payload.authToken;
    },
    clearUser: (state) => {
      state.username = null;
      state.clientId = null;
      state.email = null;
      state.authToken = null;
    },
  },
});

// 3️⃣ Export actions and reducer
export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;
