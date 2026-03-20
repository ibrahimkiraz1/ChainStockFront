import apiClient, { setToken, removeToken, getToken } from '@/lib/api/client';
import {
  User,
  LoginCredentials,
  RegisterCredentials,
  AuthResponse,
  ApiResponse,
  BackendAuthResponse,
  mapBackendUser,
} from '@/types';

export async function login(
  credentials: LoginCredentials
): Promise<ApiResponse<AuthResponse>> {
  const res = await apiClient.post<BackendAuthResponse>('/api/Auth/Login', {
    email: credentials.email,
    password: credentials.password,
  }, { skipAuth: true });

  if (res.isSuccess && res.token && res.user) {
    const user = mapBackendUser(res.user);
    setToken(res.token);
    if (typeof window !== 'undefined') {
      localStorage.setItem('chainstock_user', JSON.stringify(user));
    }
    return {
      data: { user, token: res.token },
      success: true,
      message: res.message || 'Giris basarili',
    };
  }

  return {
    data: null as unknown as AuthResponse,
    success: false,
    message: res.message || 'Giris basarisiz',
  };
}

export async function register(
  credentials: RegisterCredentials
): Promise<ApiResponse<AuthResponse>> {
  const res = await apiClient.post<BackendAuthResponse>('/api/Auth/Register', {
    name: credentials.name,
    surname: credentials.surname || '',
    email: credentials.email,
    password: credentials.password,
    phoneNumber: credentials.phoneNumber || undefined,
    address: credentials.address || undefined,
  }, { skipAuth: true });

  if (res.isSuccess && res.token && res.user) {
    const user = mapBackendUser(res.user);
    setToken(res.token);
    if (typeof window !== 'undefined') {
      localStorage.setItem('chainstock_user', JSON.stringify(user));
    }
    return {
      data: { user, token: res.token },
      success: true,
      message: res.message || 'Kayit basarili',
    };
  }

  return {
    data: null as unknown as AuthResponse,
    success: false,
    message: res.message || 'Kayit basarisiz',
  };
}

export async function logout(): Promise<ApiResponse<null>> {
  removeToken();
  return { data: null, success: true, message: 'Cikis yapildi' };
}

export async function getProfile(): Promise<ApiResponse<User>> {
  if (typeof window !== 'undefined') {
    const token = getToken();
    const stored = localStorage.getItem('chainstock_user');
    if (token && stored) {
      try {
        return { data: JSON.parse(stored), success: true };
      } catch {
        // bozuk veri - temizle
      }
    }
  }
  return {
    data: null as unknown as User,
    success: false,
    message: 'Oturum bulunamadi',
  };
}

export async function isAuthenticated(): Promise<boolean> {
  return !!getToken();
}
