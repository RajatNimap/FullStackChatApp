import api from './axios'
import type { User, UserListItem } from '@/types'

export const usersApi = {
  getAll: () =>
    api.get<UserListItem[]>('/users'),

  getMe: () =>
    api.get<User>('/users/me'),

  getById: (id: string) =>
    api.get<User>(`/users/${id}`),

  updateProfile: (data: { name: string; profilePictureUrl?: string }) =>
    api.put<{ message: string }>('/users/me', data),

  registerDeviceToken: (token: string, platform: string) =>
    api.post('/users/device-token', { token, platform }),
}
