import axios from 'axios';

interface ApiErrorEnvelope {
  error?: { message?: string };
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorEnvelope>(error)) {
    return error.response?.data?.error?.message ?? fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
