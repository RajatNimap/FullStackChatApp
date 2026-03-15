import api from './axios'
import type { AuthResponse, LoginRequest, RegisterRequest } from '@/types'

export const authApi = {
  register: (data: RegisterRequest) =>
    api.post<{ message: string }>('/auth/register', data),

  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', data),

  sendOtp: (email: string) =>
    api.post<{ message: string }>('/auth/send-otp', { email }),

  verifyOtp: (email: string, otpCode: string) =>
    api.post<{ message: string }>('/auth/verify-otp', { email, otpCode }),
}
