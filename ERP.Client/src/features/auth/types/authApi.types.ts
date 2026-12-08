export interface AuthUser {
  email: string;
  roles: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}
