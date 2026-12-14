import { ApiError } from '../api/http';

export function describeSignInError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return 'Email or password is incorrect.';
    }

    if (error.status >= 500) {
      return 'The service is unavailable right now. Try again shortly.';
    }

    return 'Sign-in failed. Try again.';
  }

  if (error instanceof TypeError) {
    return 'Could not reach the server. Check your connection.';
  }

  return 'Sign-in failed. Try again.';
}
