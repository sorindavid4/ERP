import { AUTH_STORAGE_KEYS } from "../../constants/auth";
import type { AuthSessionUser, AuthState } from "./types/authSlice.types";

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

const initialState: AuthState = {
  accessToken: sessionStorage.getItem(AUTH_STORAGE_KEYS.accessToken),
  user: (() => {
    const storedUser = sessionStorage.getItem(AUTH_STORAGE_KEYS.user);

    try {
      return storedUser ? (JSON.parse(storedUser) as AuthSessionUser) : null;
    } catch {
      return null;
    }
  })(),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{
        accessToken: string;
        user: AuthSessionUser;
      }>,
    ) => {
      state.accessToken = action.payload.accessToken;
      state.user = action.payload.user;
    },
    logout: (state) => {
      state.accessToken = null;
      state.user = null;
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
