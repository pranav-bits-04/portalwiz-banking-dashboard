/**
 * Enterprise HTTP Client Service
 * Encapsulates fetch requests with interceptor capabilities, error handling,
 * simulated latency, and error injection for robust testing.
 */

export interface ApiConfig {
  simulatedLatencyMs: number;
  simulateError: boolean;
}

export const apiConfig: ApiConfig = {
  simulatedLatencyMs: 250,
  simulateError: false,
};

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number = 500, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // Simulated network latency
  if (apiConfig.simulatedLatencyMs > 0) {
    await delay(apiConfig.simulatedLatencyMs);
  }

  // Simulated failure mode for testing error states
  if (apiConfig.simulateError && !endpoint.includes('/api/health')) {
    throw new ApiError('Simulated 500 Internal Server Error: Gateway connection failed. Please retry.', 500);
  }

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(endpoint, config);
    const contentType = response.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');

    let data: any = null;
    if (isJson) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      const errorMessage = data?.error || data?.message || `HTTP ${response.status}: ${response.statusText}`;
      throw new ApiError(errorMessage, response.status, data);
    }

    return data as T;
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(error.message || 'Network request failed. Please check server connectivity.', 0);
  }
}

export const apiClient = {
  get: <T>(url: string, params?: Record<string, any>) => {
    let finalUrl = url;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          searchParams.append(key, String(val));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        finalUrl += (finalUrl.includes('?') ? '&' : '?') + queryString;
      }
    }
    return request<T>(finalUrl, { method: 'GET' });
  },

  post: <T>(url: string, body?: any) => {
    return request<T>(url, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  put: <T>(url: string, body?: any) => {
    return request<T>(url, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  delete: <T>(url: string) => {
    return request<T>(url, { method: 'DELETE' });
  },
};
