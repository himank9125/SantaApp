import { Env } from '@/config/env';
import { tokenStorage } from '@/services/token-storage';

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  isMultipart?: boolean;
  skipAuth?: boolean;
}

async function parseErrorMessage(response: Response): Promise<{ message: string; data: unknown }> {
  const text = await response.text();
  if (!text) {
    return { message: `Request failed with status ${response.status}`, data: null };
  }
  try {
    const json = JSON.parse(text) as { message?: string; error?: string };
    const message = json.message || json.error || `Request failed with status ${response.status}`;
    return { message, data: json };
  } catch {
    return { message: text, data: text };
  }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, isMultipart = false, skipAuth = false, headers: customHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(customHeaders as Record<string, string> | undefined),
  };

  if (!skipAuth) {
    const token = await tokenStorage.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let fetchBody: BodyInit | undefined;
  if (isMultipart && body instanceof FormData) {
    // Do not manually set Content-Type for FormData so fetch adds the multipart boundary.
    fetchBody = body;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    fetchBody = JSON.stringify(body);
  }

  const url = `${Env.API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers,
      body: fetchBody,
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network request failed';
    throw new ApiError(
      `Unable to reach server at ${Env.API_BASE_URL}. (${detail})`,
      0
    );
  }

  if (!response.ok) {
    const { message, data } = await parseErrorMessage(response);
    throw new ApiError(message, response.status, data);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
