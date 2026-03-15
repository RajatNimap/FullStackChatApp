import { getInitials } from '@/utils'

interface AvatarProps {
  name: string
  src?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  isOnline?: boolean
}

const sizes = {
  sm: { container: 'w-8 h-8', text: 'text-xs', dot: 'w-2 h-2' },
  md: { container: 'w-10 h-10', text: 'text-sm', dot: 'w-2.5 h-2.5' },
  lg: { container: 'w-12 h-12', text: 'text-base', dot: 'w-3 h-3' },
  xl: { container: 'w-20 h-20', text: 'text-2xl', dot: 'w-4 h-4' },
}

export function Avatar({ name, src, size = 'md', isOnline }: AvatarProps) {
  const s = sizes[size]
  return (
    <div className="relative flex-shrink-0">
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${s.container} rounded-full object-cover`}
        />
      ) : (
        <div
          className={`${s.container} rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center`}
        >
          <span className={`${s.text} font-semibold text-white`}>
            {getInitials(name)}
          </span>
        </div>
      )}
      {isOnline !== undefined && (
        <span
          className={`absolute bottom-0 right-0 ${s.dot} rounded-full border-2 border-[#111318] ${
            isOnline ? 'bg-emerald-400' : 'bg-zinc-500'
          }`}
        />
      )}
    </div>
  )
}
