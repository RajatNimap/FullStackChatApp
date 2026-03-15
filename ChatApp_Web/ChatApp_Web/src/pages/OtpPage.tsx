import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks'
import { Button } from '@/components/common'

export default function OtpPage() {
  const { verifyOtp, sendOtp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const email = (location.state as any)?.email ?? ''

  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [timer, setTimer] = useState(60)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (!email) navigate('/login')
    const t = setInterval(() => setTimer((v) => (v > 0 ? v - 1 : 0)), 1000)
    return () => clearInterval(t)
  }, [])

  const handleChange = (val: string, i: number) => {
    const digits = val.replace(/\D/g, '')
    const next = [...otp]
    next[i] = digits.slice(-1)
    setOtp(next)
    if (digits && i < 5) refs.current[i + 1]?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i - 1]?.focus()
  }

  const handleVerify = async () => {
    const code = otp.join('')
    if (code.length < 6) return toast.error('Enter the complete 6-digit OTP')
    setLoading(true)
    try {
      const ok = await verifyOtp(email, code)
      if (ok) {
        toast.success('Email verified!')
        navigate('/login')
      } else {
        toast.error('Invalid or expired OTP')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    await sendOtp(email)
    setTimer(60)
    setOtp(['', '', '', '', '', ''])
    toast.success('New OTP sent!')
  }

  return (
    <div className="min-h-screen bg-[#0d0f13] flex items-center justify-center p-4">
      <div className="w-full max-w-sm text-center">
        <div className="text-5xl mb-6">📧</div>
        <h1 className="text-3xl font-bold text-white mb-2">Verify Email</h1>
        <p className="text-zinc-500 text-sm mb-8">
          We sent a 6-digit code to{' '}
          <span className="text-blue-400 font-medium">{email}</span>
        </p>

        {/* OTP Boxes */}
        <div className="flex justify-center gap-3 mb-8">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              value={digit}
              onChange={(e) => handleChange(e.target.value, i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              maxLength={1}
              className={`w-12 h-14 text-center text-xl font-bold rounded-xl border-2 bg-[#1a1d24] text-white outline-none transition-all ${
                digit ? 'border-blue-500' : 'border-[#2a2d36]'
              } focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20`}
            />
          ))}
        </div>

        <Button size="lg" loading={loading} onClick={handleVerify}>
          Verify
        </Button>

        <div className="mt-5">
          {timer > 0 ? (
            <p className="text-zinc-600 text-sm">Resend code in {timer}s</p>
          ) : (
            <button
              onClick={handleResend}
              className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
            >
              Resend OTP
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
