export interface ApiError {
  status?: number | string;
  data?: {
    message?: string;
    detail?: string;
    title?: string;
    errors?: Record<string, string[]>;
  };
}
