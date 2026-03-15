import { useState, useEffect, useRef, useCallback } from "react";
import { useChatStore, useAuthStore } from "@/store";
import { messagesApi, uploadApi } from "@/api";
import { signalRService } from "@/services/signalr.service";
import { ContactList, MessageBubble } from "@/components/chat";
import { Avatar } from "@/components/common";
import { formatDateDivider, formatLastSeen } from "@/utils";
import { Message } from "@/types";
import toast from "react-hot-toast";

export default function ChatPage() {
  const { user } = useAuthStore();
  const { contacts, activeContactId, messages, typingUsers, setActiveContact } =
    useChatStore();

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [uploading, setUploading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout>>();

  const activeContact = contacts.find((c) => c.id === activeContactId);
  const currentMessages = activeContactId
    ? (messages[activeContactId] ?? [])
    : [];
  const isTyping = activeContactId ? typingUsers[activeContactId] : false;

  // Load messages when active contact changes
  useEffect(() => {
    if (!activeContactId) return;
    setLoadingMsgs(true);
    setPage(1);
    messagesApi
      .getConversation(activeContactId, 1)
      .then((res) => {
        const { addMessage, messages: storeMessages } = useChatStore.getState();
        res.data.messages.forEach((m) => addMessage(activeContactId, m));
        setHasMore(res.data.hasMore);
      })
      .finally(() => {
        setLoadingMsgs(false);
        setTimeout(
          () => bottomRef.current?.scrollIntoView({ behavior: "instant" }),
          50,
        );
      });
  }, [activeContactId]);

  useEffect(() => {
    const startConnection = async () => {
      try {
        await signalRService.start();
      } catch (error) {
        console.error("Failed to start SignalR connection:", error);
        toast.error("Connection failed. Please refresh the page.");
      }
    };
    startConnection();

    // Optional: Handle reconnection on connection loss
    const handleReconnect = () => {
      signalRService.start().catch(console.error);
    };
    // Subscribe to the onreconnected event if available
    const connection = signalRService.getConnection();
    if (connection && typeof connection.onreconnected === "function") {
      connection.onreconnected(handleReconnect);
    }

    return () => {
      if (connection && typeof connection.onreconnected === "function") {
        connection.onreconnected(() => {});
      }
    };
  }, []);

  // Scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentMessages.length]);
  const handleSend = async () => {
    if (!input.trim() || !activeContactId || sending) return;
    const text = input.trim();
    setInput("");
    setSending(true);
    try {
      await signalRService.invoke("SendMessage", {
        receiverId: activeContactId,
        messageText: text,
        imageUrl: null,
      });
    } catch (error) {
      toast.error("Failed to send message");
      console.log(error);
      setInput(text);
      // Optional: Attempt to reconnect on send failure
      if (error) {
        signalRService.start().catch(() => toast.error("Reconnection failed"));
      }
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTyping = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (!activeContactId) return;
    signalRService.invoke("SendTyping", activeContactId, true).catch(() => {});
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      signalRService
        .invoke("SendTyping", activeContactId, false)
        .catch(() => {});
    }, 2500);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeContactId) return;
    setUploading(true);
    try {
      const res = await uploadApi.uploadImage(file);
      await signalRService.invoke("SendMessage", {
        receiverId: activeContactId,
        messageText: null,
        imageUrl: res.data.url,
      });
    } catch {
      toast.error("Failed to send image");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const loadMore = async () => {
    if (!activeContactId || !hasMore || loadingMsgs) return;
    setLoadingMsgs(true);
    const nextPage = page + 1;
    try {
      const res = await messagesApi.getConversation(activeContactId, nextPage);
      res.data.messages.forEach((m) =>
        useChatStore.getState().addMessage(activeContactId, m),
      );
      setHasMore(res.data.hasMore);
      setPage(nextPage);
    } finally {
      setLoadingMsgs(false);
    }
  };

  // Group messages by date
  const groupedMessages = currentMessages.reduce<
    { date: string; msgs: Message[] }[]
  >((acc, msg) => {
    const date = formatDateDivider(msg.createdAt);
    const last = acc[acc.length - 1];
    if (!last || last.date !== date) acc.push({ date, msgs: [msg] });
    else last.msgs.push(msg);
    return acc;
  }, []);

  return (
    <div className="flex h-full">
      {/* Contact List */}
      <ContactList
        onSelectContact={setActiveContact}
        activeId={activeContactId}
      />

      {/* Chat Area */}
      {activeContact ? (
        <div className="flex-1 flex flex-col bg-[#0d0f13]">
          {/* Header */}
          <div className="flex items-center gap-3 px-5 py-3.5 border-b border-[#1e2028] bg-[#111318]">
            <Avatar
              name={activeContact.name}
              src={activeContact.profilePictureUrl}
              size="md"
              isOnline={activeContact.isOnline}
            />
            <div>
              <h2 className="font-semibold text-white text-sm">
                {activeContact.name}
              </h2>
              {isTyping ? (
                <p className="text-xs text-blue-400 italic">typing...</p>
              ) : (
                <p className="text-xs text-zinc-500">
                  {activeContact.isOnline
                    ? "Online"
                    : `Last seen ${formatLastSeen(activeContact.lastSeen)}`}
                </p>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col">
            {hasMore && (
              <button
                onClick={loadMore}
                disabled={loadingMsgs}
                className="mx-auto mb-4 text-xs text-blue-400 hover:text-blue-300 border border-blue-500/30 rounded-full px-4 py-1.5 transition-colors"
              >
                {loadingMsgs ? "Loading..." : "Load older messages"}
              </button>
            )}

            {loadingMsgs && currentMessages.length === 0 ? (
              <div className="flex items-center justify-center flex-1">
                <span className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
              </div>
            ) : (
              groupedMessages.map(({ date, msgs }) => (
                <div key={date}>
                  <div className="flex items-center gap-3 my-4">
                    <div className="flex-1 h-px bg-[#1e2028]" />
                    <span className="text-xs text-zinc-600 bg-[#1a1d24] px-3 py-1 rounded-full">
                      {date}
                    </span>
                    <div className="flex-1 h-px bg-[#1e2028]" />
                  </div>
                  {msgs.map((msg) => (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      isMine={msg.senderId === user?.id}
                    />
                  ))}
                </div>
              ))
            )}

            {isTyping && (
              <div className="flex justify-start mb-2">
                <div className="bg-[#1e2028] rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1 items-center">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <div className="px-4 py-3 border-t border-[#1e2028] bg-[#111318]">
            <div className="flex items-end gap-2 bg-[#1a1d24] border border-[#2a2d36] rounded-2xl px-3 py-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {uploading ? (
                  <span className="w-4 h-4 border-2 border-zinc-500/30 border-t-zinc-500 rounded-full animate-spin" />
                ) : (
                  <span className="text-lg">📎</span>
                )}
              </button>
              <textarea
                value={input}
                onChange={handleTyping}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                rows={1}
                className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-600 outline-none resize-none max-h-32 py-1"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || sending}
                className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-500 transition-colors active:scale-95"
              >
                {sending ? (
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <svg
                    className="w-4 h-4 text-white rotate-90"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                    />
                  </svg>
                )}
              </button>
            </div>
            <p className="text-xs text-zinc-700 mt-1.5 ml-1">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#0d0f13] text-center">
          <div className="w-20 h-20 rounded-3xl bg-[#1a1d24] flex items-center justify-center mb-5 text-4xl">
            💬
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">
            Your Messages
          </h2>
          <p className="text-zinc-600 text-sm max-w-xs">
            Select a contact from the left to start chatting
          </p>
        </div>
      )}
    </div>
  );
}
