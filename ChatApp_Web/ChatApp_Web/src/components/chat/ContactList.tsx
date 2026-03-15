import { useEffect, useState } from 'react'
import { useChatStore } from '@/store'
import { usersApi } from '@/api'
import { Avatar } from '@/components/common'
import { formatContactTime } from '@/utils'
import { cn } from '@/utils'

interface ContactListProps {
  onSelectContact: (id: string) => void
  activeId?: string | null
}

export function ContactList({ onSelectContact, activeId }: ContactListProps) {
  const { contacts, setContacts } = useChatStore()
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    usersApi.getAll()
      .then((res) => setContacts(res.data))
      .finally(() => setLoading(false))
  }, [])

  const filtered = contacts.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="w-72 flex flex-col border-r border-[#1e2028] bg-[#111318]">
      {/* Header */}
      <div className="px-4 pt-5 pb-3">
        <h1 className="text-lg font-bold text-white mb-3">Messages</h1>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">🔍</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="w-full bg-[#1a1d24] border border-[#2a2d36] rounded-lg pl-8 pr-3 py-2 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-blue-500/50 transition-colors"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <span className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-zinc-600">
            <span className="text-3xl mb-2">👥</span>
            <p className="text-sm">No contacts found</p>
          </div>
        ) : (
          filtered.map((contact) => (
            <button
              key={contact.id}
              onClick={() => onSelectContact(contact.id)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left',
                activeId === contact.id && 'bg-blue-600/10 border-r-2 border-blue-500'
              )}
            >
              <Avatar
                name={contact.name}
                src={contact.profilePictureUrl}
                size="md"
                isOnline={contact.isOnline}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white truncate">
                    {contact.name}
                  </span>
                  {contact.lastMessageTime && (
                    <span className="text-xs text-zinc-600 flex-shrink-0">
                      {formatContactTime(contact.lastMessageTime)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 truncate mt-0.5">
                  {contact.lastMessagePreview ?? (
                    contact.isOnline ? (
                      <span className="text-emerald-500">Online</span>
                    ) : 'Tap to chat'
                  )}
                </p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
