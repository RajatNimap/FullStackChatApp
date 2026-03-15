import { create } from 'zustand'
import type { Message, UserListItem } from '@/types'

interface ChatState {
  contacts: UserListItem[]
  activeContactId: string | null
  messages: Record<string, Message[]>
  typingUsers: Record<string, boolean>
  setContacts: (contacts: UserListItem[]) => void
  setActiveContact: (id: string | null) => void
  addMessage: (contactId: string, message: Message) => void
  updateMessageStatus: (messageId: string, status: string) => void
  setTyping: (userId: string, isTyping: boolean) => void
  updateContactStatus: (userId: string, isOnline: boolean, lastSeen: string) => void
  updateLastMessage: (contactId: string, preview: string, time: string) => void
}

export const useChatStore = create<ChatState>((set) => ({
  contacts: [],
  activeContactId: null,
  messages: {},
  typingUsers: {},

  setContacts: (contacts) => set({ contacts }),

  setActiveContact: (id) => set({ activeContactId: id }),

  addMessage: (contactId, message) =>
    set((state) => {
      const existing = state.messages[contactId] ?? []
      const alreadyExists = existing.find((m) => m.id === message.id)
      return {
        messages: {
          ...state.messages,
          [contactId]: alreadyExists
            ? existing.map((m) => (m.id === message.id ? message : m))
            : [...existing, message],
        },
      }
    }),

  updateMessageStatus: (messageId, status) =>
    set((state) => {
      const updated = { ...state.messages }
      for (const key of Object.keys(updated)) {
        updated[key] = updated[key].map((m) =>
          m.id === messageId ? { ...m, status: status as any } : m
        )
      }
      return { messages: updated }
    }),

  setTyping: (userId, isTyping) =>
    set((state) => ({
      typingUsers: { ...state.typingUsers, [userId]: isTyping },
    })),

  updateContactStatus: (userId, isOnline, lastSeen) =>
    set((state) => ({
      contacts: state.contacts.map((c) =>
        c.id === userId ? { ...c, isOnline, lastSeen } : c
      ),
    })),

  updateLastMessage: (contactId, preview, time) =>
    set((state) => ({
      contacts: state.contacts.map((c) =>
        c.id === contactId
          ? { ...c, lastMessagePreview: preview, lastMessageTime: time }
          : c
      ),
    })),
}))
