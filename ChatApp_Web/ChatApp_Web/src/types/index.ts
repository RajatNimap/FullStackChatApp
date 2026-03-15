// ─── Auth ────────────────────────────────────────────────────────────────────
export interface User {
  id: string
  email: string
  name: string
  profilePictureUrl?: string
  isOnline: boolean
  lastSeen: string
}

export interface AuthResponse {
  token: string
  user: User
}

// ─── Messages ────────────────────────────────────────────────────────────────
export type MessageStatus = 'Sent' | 'Delivered' | 'Read'

export interface Message {
  id: string
  senderId: string
  receiverId: string
  messageText?: string
  imageUrl?: string
  status: MessageStatus
  createdAt: string
  senderName: string
  senderProfilePicture?: string
}

export interface MessagePage {
  messages: Message[]
  hasMore: boolean
  totalCount: number
}

// ─── Users ───────────────────────────────────────────────────────────────────
export interface UserListItem {
  id: string
  name: string
  profilePictureUrl?: string
  isOnline: boolean
  lastSeen: string
  lastMessagePreview?: string
  lastMessageTime?: string
}

// ─── SignalR Events ───────────────────────────────────────────────────────────
export interface TypingEvent {
  senderId: string
  receiverId: string
  isTyping: boolean
}

export interface MessageStatusUpdate {
  messageId: string
  status: string
}

export interface UserStatusUpdate {
  userId: string
  isOnline: boolean
  lastSeen: string
}

// ─── API Request Types ────────────────────────────────────────────────────────
export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  name: string
  password: string
}

export interface SendMessageRequest {
  receiverId: string
  messageText?: string
  imageUrl?: string
}
