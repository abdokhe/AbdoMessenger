import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { id, token } from "../types";

export interface AuthState {
  authenticated: boolean;
  user_name: string | undefined;
  user_id: id | undefined;
  access_token: token | undefined;
  refresh_token: token | undefined;
}

export const initialState: AuthState = {
  authenticated: false,
  user_name: undefined,
  user_id: undefined,
  access_token: undefined,
  refresh_token: undefined
};

export const AuthSlice = createSlice({
  name: "Auth",
  initialState: initialState,
  reducers: {
    changeState: (state, action: PayloadAction<AuthState>) => {
      state.authenticated = action.payload.authenticated;
      state.user_name = action.payload.user_name;
      state.user_id = action.payload.user_id;
      state.access_token = action.payload.access_token;
      state.refresh_token = action.payload.refresh_token;
    }
  }
});

// Action creators are generated for each case reducer function
export const { changeState } = AuthSlice.actions;

export default AuthSlice.reducer;
