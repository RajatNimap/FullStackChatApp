import { useAuthStore } from '@/store'
import { authApi } from '@/api'
import { signalRService } from '@/services/signalr.service'
import type { User } from '@/types'

export function useAuth() {
  const { user, token, setAuth, updateUser, logout: storeLogout } = useAuthStore()

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password })
    setAuth(res.data.user, res.data.token)
  }

  const register = async (email: string, name: string, password: string) => {
    await authApi.register({ email, name, password })
  }

  const sendOtp = async (email: string) => {
    await authApi.sendOtp(email)
  }

  const verifyOtp = async (email: string, otp: string): Promise<boolean> => {
    try {
      await authApi.verifyOtp(email, otp)
      return true
    } catch {
      return false
    }
  }

  const logout = async () => {
    await signalRService.disconnect()
    storeLogout()
  }

  return {
    user,
    token,
    isAuthenticated: !!token,
    login,
    register,
    sendOtp,
    verifyOtp,
    logout,
    updateUser,
  }
}
