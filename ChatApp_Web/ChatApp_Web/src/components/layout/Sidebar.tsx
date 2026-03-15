import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks'
import { Avatar } from '@/components/common'
import { cn } from '@/utils'

const navItems = [
  { to: '/chat', icon: '💬', label: 'Chats' },
  { to: '/profile', icon: '👤', label: 'Profile' },
]

export function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <aside className="w-16 flex flex-col items-center py-4 gap-2 bg-[#111318] border-r border-[#1e2028]">
      {/* Logo */}
      <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center mb-4 shadow-lg shadow-blue-600/30">
        <span className="text-lg">💬</span>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            title={item.label}
            className={({ isActive }) =>
              cn(
                'w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all duration-200',
                isActive
                  ? 'bg-blue-600/20 text-blue-400'
                  : 'text-zinc-500 hover:bg-white/5 hover:text-zinc-300'
              )
            }
          >
            {item.icon}
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="flex flex-col items-center gap-2 mt-auto">
        <button
          onClick={handleLogout}
          title="Logout"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-500 hover:bg-red-500/10 hover:text-red-400 transition-all"
        >
          🚪
        </button>
        {user && (
          <NavLink to="/profile">
            <Avatar name={user.name} src={user.profilePictureUrl} size="sm" />
          </NavLink>
        )}
      </div>
    </aside>
  )
}
