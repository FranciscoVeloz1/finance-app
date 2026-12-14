import { ApiError } from '../api/http';

// Server messages for these codes are already specific and user-facing, so they pass through.
const PASSTHROUGH_CODES = new Set(['CONFLICT', 'CATEGORY_IN_USE']);

export function describeRequestError(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.code === 'PERIOD_ARCHIVED') {
      return 'This period is closed and can no longer be changed.';
    }

    if (error.status === 404) {
      return 'We could not find that item.';
    }

    if (PASSTHROUGH_CODES.has(error.code)) {
      return error.message;
    }
  }

  if (error instanceof TypeError) {
    return 'Could not reach the server. Check your connection.';
  }

  return fallback;
}
