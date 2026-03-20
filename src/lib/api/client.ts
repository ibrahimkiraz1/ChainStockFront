const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5160';

// ─── Custom API Error ────────────────────────────────────
export class ApiError extends Error {
  status: number;
  isAuthError: boolean;
  data: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isAuthError = status === 401;
    this.data = data;
  }
}

// ─── Token helpers ───────────────────────────────────────
export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('chainstock_token');
}

export function setToken(token: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('chainstock_token', token);
  }
}

export function removeToken(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('chainstock_token');
    localStorage.removeItem('chainstock_user');
  }
}

// ─── Request helper ──────────────────────────────────────
interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  skipAuth?: boolean;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {}, skipAuth = false } = options;

  const isFormData = body instanceof FormData;
  const config: RequestInit = {
    method,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      Accept: 'application/json',
      ...headers,
    },
  };

  if (body) {
    config.body = isFormData ? (body as FormData) : JSON.stringify(body);
  }

  if (!skipAuth) {
    const token = getToken();
    if (token) {
      (config.headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }
  }

  const url = `${API_URL}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, config);
  } catch (error) {
    throw new ApiError(0, 'Sunucuya baglanilamadi. Lutfen internet baglantinizi kontrol edin.');
  }

  // 401 Unauthorized - token gecersiz veya suresi dolmus
  if (response.status === 401) {
    removeToken();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    throw new ApiError(401, 'Oturum suresi doldu. Lutfen tekrar giris yapin.');
  }

  // Diger hata durumlari
  if (!response.ok) {
    let errorData: unknown = null;
    let errorMessage = `Bir hata olustu (${response.status})`;
    try {
      errorData = await response.json();
      if (errorData && typeof errorData === 'object' && 'message' in errorData) {
        errorMessage = (errorData as { message: string }).message;
      }
    } catch {
      // JSON parse edilemezse varsayilan mesaji kullan
    }
    throw new ApiError(response.status, errorMessage, errorData);
  }

  // 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

// ─── Shorthand methods ───────────────────────────────────
export const apiClient = {
  get: <T>(endpoint: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(endpoint, { ...options, method: 'POST', body }),

  put: <T>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(endpoint, { ...options, method: 'PUT', body }),

  delete: <T>(endpoint: string, options?: Omit<RequestOptions, 'method'>) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
};

export default apiClient;
