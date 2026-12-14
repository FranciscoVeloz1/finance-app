import type { z } from 'zod';
import { apiErrorBodySchema } from '../types/api';

export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function isUnauthorized(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.status === 401;
  }

  return false;
}

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export interface RequestOptions<T> {
  method?: HttpMethod;
  body?: unknown;
  token?: string | null;
  schema: z.ZodType<T>;
}

export async function request<T>(path: string, options: RequestOptions<T>): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  if (!response.ok) {
    throw await toApiError(response);
  }

  if (response.status === 204) {
    return options.schema.parse(undefined);
  }

  const json: unknown = await response.json();

  return options.schema.parse(json);
}

async function toApiError(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => {
    return null;
  });
  const parsed = apiErrorBodySchema.safeParse(body);

  if (parsed.success) {
    return new ApiError(response.status, parsed.data.error, parsed.data.message);
  }

  return new ApiError(response.status, 'UNKNOWN', `Request failed with status ${response.status}`);
}
