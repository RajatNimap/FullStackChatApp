import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks'
import { usersApi, uploadApi } from '@/api'
import { Avatar, Button, Input } from '@/components/common'
import { signalRService } from '@/services/signalr.service'

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.name ?? '')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleSave = async () => {
    if (!name.trim()) return toast.error('Name is required')
    setSaving(true)
    try {
      await usersApi.updateProfile({ name: name.trim(), profilePictureUrl: user?.profilePictureUrl })
      if (user) updateUser({ ...user, name: name.trim() })
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await uploadApi.uploadProfilePicture(file)
      await usersApi.updateProfile({ name: user?.name ?? '', profilePictureUrl: res.data.url })
      if (user) updateUser({ ...user, profilePictureUrl: res.data.url })
      toast.success('Avatar updated!')
    } catch {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  if (!user) return null

  return (
    <div className="flex-1 overflow-y-auto bg-[#0d0f13]">
      <div className="max-w-lg mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold text-white mb-8">Profile Settings</h1>

        {/* Avatar */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative group">
            <Avatar name={user.name} src={user.profilePictureUrl} size="xl" />
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              {uploading ? (
                <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <span className="text-white text-xs font-medium">Change</span>
              )}
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarUpload}
          />
          <p className="text-zinc-600 text-xs mt-3">Click avatar to change photo</p>
        </div>

        {/* Info Card */}
        <div className="bg-[#111318] border border-[#1e2028] rounded-2xl p-6 mb-5">
          <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-5">
            Account Info
          </h2>
          <div className="flex flex-col gap-4">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Email
              </label>
              <div className="w-full bg-[#1a1d24] border border-[#2a2d36] rounded-xl px-4 py-3 text-sm text-zinc-500">
                {user.email}
              </div>
            </div>
          </div>
        </div>

        <Button size="lg" loading={saving} onClick={handleSave} className="mb-4">
          Save Changes
        </Button>

        {/* Account Section */}
        <div className="bg-[#111318] border border-[#1e2028] rounded-2xl p-6">
          <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">
            Account
          </h2>
          <Button variant="danger" size="lg" onClick={handleLogout}>
            🚪 Sign Out
          </Button>
        </div>
      </div>
    </div>
  )
}
