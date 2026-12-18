export interface ApiSuccessResponse<T = unknown> {
  success: true;
  message: string;
  data?: T;
  timestamp: string;
}

export interface SuccessResponseOptions<T = unknown> {
  message: string;
  data?: T;
  statusCode?: number;
}

// Error Response
export interface ApiErrorResponse {
  success: false;
  message: string;
  timestamp: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}
