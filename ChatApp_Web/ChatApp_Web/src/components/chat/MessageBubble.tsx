import { Message } from '@/types'
import { formatMessageTime } from '@/utils'

interface MessageBubbleProps {
  message: Message
  isMine: boolean
}

function StatusTick({ status }: { status: string }) {
  if (status === 'Read') return <span className="text-blue-400 text-xs font-bold">✓✓</span>
  if (status === 'Delivered') return <span className="text-zinc-400 text-xs font-bold">✓✓</span>
  return <span className="text-zinc-600 text-xs">✓</span>
}

export function MessageBubble({ message, isMine }: MessageBubbleProps) {
  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-1`}>
      <div
        className={`max-w-[65%] rounded-2xl px-4 py-2.5 ${
          isMine
            ? 'bg-blue-600 rounded-br-sm'
            : 'bg-[#1e2028] rounded-bl-sm'
        }`}
      >
        {message.imageUrl && (
          <img
            src={message.imageUrl}
            alt="Shared"
            className="rounded-xl max-w-full max-h-64 object-cover mb-1.5 cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => window.open(message.imageUrl, '_blank')}
          />
        )}
        {message.messageText && (
          <p className="text-sm text-white leading-relaxed break-words">
            {message.messageText}
          </p>
        )}
        <div className={`flex items-center gap-1 mt-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
          <span className="text-xs text-white/40">
            {formatMessageTime(message.createdAt)}
          </span>
          {isMine && <StatusTick status={message.status} />}
        </div>
      </div>
    </div>
  )
}
