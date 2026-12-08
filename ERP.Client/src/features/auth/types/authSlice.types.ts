import type { AuthUser } from "./authApi.types";
export interface AuthSessionUser extends AuthUser {
  expiresAtUtc: string;
}

export interface AuthState {
  accessToken: string | null;
  user: AuthSessionUser | null;
}
