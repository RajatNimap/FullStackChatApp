# ChatApp Web — React Frontend

Production-ready React web frontend for ChatApp.

**Stack:** React 18 + TypeScript + Vite + Zustand + TailwindCSS + React Router v6 + SignalR

---

## 🗂️ Folder Structure

```
src/
├── api/                    # All HTTP calls (Axios instances per resource)
│   ├── axios.ts            # Base Axios instance with JWT interceptor
│   ├── auth.api.ts         # register, login, send-otp, verify-otp
│   ├── users.api.ts        # getAll, getMe, updateProfile
│   ├── messages.api.ts     # getConversation, send
│   ├── upload.api.ts       # uploadImage, uploadProfilePicture
│   └── index.ts            # Re-exports
│
├── components/
│   ├── auth/               # (reserved for future auth-specific components)
│   ├── chat/
│   │   ├── ContactList.tsx # Left sidebar contact list with search
│   │   └── MessageBubble.tsx # Single message with status ticks
│   ├── common/
│   │   ├── Avatar.tsx      # Reusable avatar with online dot
│   │   ├── Button.tsx      # Primary / ghost / danger variants
│   │   ├── Input.tsx       # Labelled input with error state
│   │   └── index.ts
│   └── layout/
│       ├── AppLayout.tsx   # Root layout with Sidebar + Outlet
│       ├── Sidebar.tsx     # Icon-only vertical nav
│       └── index.ts
│
├── context/                # (Auth state lives in Zustand store)
│
├── hooks/
│   ├── useAuth.ts          # login, register, sendOtp, verifyOtp, logout
│   ├── useSignalR.ts       # Sets up all SignalR event listeners
│   └── index.ts
│
├── pages/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── OtpPage.tsx         # 6-box OTP input with resend timer
│   ├── ChatPage.tsx        # Full chat UI with pagination
│   ├── ProfilePage.tsx     # Avatar upload + profile edit
│   ├── NotFoundPage.tsx
│   └── index.ts
│
├── router/
│   ├── AppRouter.tsx       # createBrowserRouter config
│   ├── ProtectedRoute.tsx  # Redirects to /login if not authenticated
│   ├── GuestRoute.tsx      # Redirects to /chat if already authenticated
│   └── index.ts
│
├── services/
│   └── signalr.service.ts  # SignalR hub singleton with reconnect logic
│
├── store/
│   ├── auth.store.ts       # Zustand: user, token, setAuth, logout
│   ├── chat.store.ts       # Zustand: contacts, messages, typing state
│   └── index.ts
│
├── styles/
│   └── globals.css         # Tailwind directives + CSS variables + animations
│
├── types/
│   └── index.ts            # All TypeScript interfaces
│
├── utils/
│   ├── format.ts           # Date/time formatting helpers
│   ├── cn.ts               # clsx className utility
│   └── index.ts
│
└── main.tsx                # App entry point
```

---

## ⚙️ Setup

### 1 — Install dependencies
```bash
npm install
```

### 2 — Configure environment
Copy `.env.example` to `.env` and set your backend URL:
```env
VITE_API_URL=http://localhost:5000
```

### 3 — Start development server
```bash
npm run dev
```

App runs at **http://localhost:3000**

### 4 — Build for production
```bash
npm run build
```

---

## 🔗 How It Connects to the Backend

| Feature | How |
|---|---|
| Auth (login/register/OTP) | REST via `/api/auth/*` |
| User list + profile | REST via `/api/users/*` |
| Message history | REST via `/api/messages/*` (paginated) |
| Real-time messages | SignalR `/hubs/chat` |
| Typing indicator | SignalR `SendTyping` event |
| Online/offline status | SignalR `UserStatusChanged` event |
| Message status ticks | SignalR `MessageDelivered` + `MessageRead` |
| Image upload | REST `multipart/form-data` via `/api/upload/*` |

---

## 🔒 Auth Flow

```
User logs in → JWT stored in localStorage
      ↓
Axios interceptor attaches token to every request
      ↓
SignalR connects with token in query string
      ↓
On 401 response → auto logout + redirect to /login
```

---

## 🧩 State Management (Zustand)

```
useAuthStore    → user, token, setAuth, logout
useChatStore    → contacts, messages{}, typingUsers{}, activeContactId
```

Both stores are persisted to localStorage via zustand/middleware persist.

---

## 💬 Message Status Ticks

| Status | Display |
|---|---|
| Sent | ✓ (grey) |
| Delivered | ✓✓ (grey) |
| Read | ✓✓ (blue) |
