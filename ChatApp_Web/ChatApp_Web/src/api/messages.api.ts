import api from './axios'
import type { MessagePage, SendMessageRequest, Message } from '@/types'

export const messagesApi = {
  getConversation: (otherUserId: string, page = 1, pageSize = 20) =>
    api.get<MessagePage>(`/messages/${otherUserId}`, {
      params: { page, pageSize },
    }),

  send: (data: SendMessageRequest) =>
    api.post<Message>('/messages', data),
}
