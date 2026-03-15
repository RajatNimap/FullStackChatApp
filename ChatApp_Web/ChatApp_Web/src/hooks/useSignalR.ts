import { useEffect } from 'react'
import { signalRService } from '@/services/signalr.service'
import { useChatStore } from '@/store'
import { useAuthStore } from '@/store'
import type { Message, MessageStatusUpdate, TypingEvent, UserStatusUpdate } from '@/types'

export function useSignalR() {
  const { user } = useAuthStore()
  const { addMessage, updateMessageStatus, setTyping, updateContactStatus, updateLastMessage } =
    useChatStore()

  useEffect(() => {
    if (!user) return

    signalRService.connect().catch(console.error)

    const handleReceiveMessage = (msg: Message) => {
      const contactId = msg.senderId === user.id ? msg.receiverId : msg.senderId
      addMessage(contactId, msg)
      updateLastMessage(contactId, msg.messageText ?? '📷 Image', msg.createdAt)
      if (msg.senderId !== user.id) {
        signalRService.invoke('MarkMessageRead', msg.id).catch(() => {})
      }
    }

    const handleDelivered = (data: MessageStatusUpdate) => {
      updateMessageStatus(data.messageId, 'Delivered')
    }

    const handleRead = (data: MessageStatusUpdate) => {
      updateMessageStatus(data.messageId, 'Read')
    }

    const handleTyping = (data: TypingEvent) => {
      setTyping(data.senderId, data.isTyping)
      if (data.isTyping) {
        setTimeout(() => setTyping(data.senderId, false), 3500)
      }
    }

    const handleStatusChanged = (data: UserStatusUpdate) => {
      updateContactStatus(data.userId, data.isOnline, data.lastSeen)
    }

    signalRService.on('ReceiveMessage', handleReceiveMessage)
    signalRService.on('MessageDelivered', handleDelivered)
    signalRService.on('MessageRead', handleRead)
    signalRService.on('TypingIndicator', handleTyping)
    signalRService.on('UserStatusChanged', handleStatusChanged)

    return () => {
      signalRService.off('ReceiveMessage', handleReceiveMessage)
      signalRService.off('MessageDelivered', handleDelivered)
      signalRService.off('MessageRead', handleRead)
      signalRService.off('TypingIndicator', handleTyping)
      signalRService.off('UserStatusChanged', handleStatusChanged)
    }
  }, [user])
}
