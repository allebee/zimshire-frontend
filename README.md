# ZimShire Frontend

A production-ready Next.js 15 chat interface for the ZimShire AI investment research platform.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Streaming | Custom SSE parser + Vercel AI SDK `useChat` |
| Auth | NextAuth.js v4 (CredentialsProvider) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Markdown | `react-markdown` + `remark-gfm` |
| Animations | Framer Motion |
| Data fetching | SWR (stale-while-revalidate) |
| Toasts | Sonner |

## Functionality

### Chat

- **Real-time token streaming** — custom SSE reader parses `data: {...}` chunks and appends tokens to the message in real-time with zero DOM-latency
- **Optimistic UI** — user message appears instantly before the backend responds
- **Stop generation** — the send button switches to a ■ Stop button while streaming; clicking it aborts the fetch stream mid-response
- **Enter to send** — `Enter` submits, `Shift+Enter` creates a newline
- **Model selector** — dropdown in top-right corner to switch LLM per message:
  - Gemini 3.1 Flash Lite
  - GPT-4o Mini *(default)*
  - Claude Haiku 4.5
  - GPT-4o
  - Gemini 2.5 Flash Lite
  - Claude Sonnet 4.6
- **Agent status badges** — animated pill badges appear above the response while the backend LangGraph agent is running tools (e.g. "Running search buffett letters..."), and flip to a ✓ checkmark when the tool finishes
- **Full Markdown rendering** — responses render headings, bold, code blocks, tables (GFM), and links
- **Error toast** — network or API errors surface as a dismissable Sonner toast

### Message Bubbles

- User messages: right-aligned, purple (`#5942E9`) background
- Assistant messages: left-aligned, white card with `ZimShire` + brain icon header
- **Thumbs feedback** — 👍 / 👎 buttons below every assistant message; clicking posts to `/api/feedback` (stored in PostgreSQL via the backend); shows success/error toast

### Sidebar

- **Chat history** — loads all past conversations via SWR (`/api/history`); auto-refreshes on focus
- **Active chat highlight** — selected conversation shown in purple
- **Resume conversation** — clicking a history item fetches and restores the full message thread (`/api/history/{id}`)
- **Delete chat** — hover any conversation to reveal a 🗑 trash icon; confirms before calling `DELETE /api/history/{id}`; if the active chat is deleted, resets to a fresh session
- **New Chat button** — clears messages and resets conversation ID
- **User avatar + name** — initials shown from the NextAuth session
- **Sign Out** — calls `signOut()` and redirects to `/login`

### Authentication

- **Protected routes** — unauthenticated users are redirected to `/login` automatically
- **Mock credentials**: username `admin`, password `zimshire` (configured in `src/lib/auth.ts`)
- **JWT session** — NextAuth stores session in a signed JWT cookie; no database required
- **Server-side proxy** — all `/api/*` Next.js routes verify the session before forwarding to FastAPI; the `BACKEND_API_KEY` is injected server-side and never exposed to the browser

### Security

- The FastAPI `X-API-Key` header is injected only from the Next.js server runtime via `process.env.BACKEND_API_KEY`
- All API route handlers call `getServerSession()` before proxying — unauthenticated requests get `401` before any backend call is made

## Local Setup

### Prerequisites

Backend must be running on `http://localhost:8000`. See [backend README](../zimshire/README.md) for setup.

### Install & Run

```bash
cd zimshire-frontend
cp .env.example .env.local   # then fill in values
npm install
npm run dev -- --port 3001
```

Open **http://localhost:3001** and log in with `admin` / `zimshire`.

### Environment Variables

```env
# Must match LITELLM_API_KEY in the backend .env
BACKEND_API_KEY=zimshire-dev-secret

# Any random string
NEXTAUTH_SECRET=your-nextauth-secret-here

# URL this frontend runs on
NEXTAUTH_URL=http://localhost:3001
```

> **Note:** If you change the backend port or host, update the hardcoded `http://localhost:8000` in each `src/app/api/*/route.ts` file, or extract it to a `BACKEND_URL` env var.

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main chat page (SSE parser, model selector, optimistic UI)
│   ├── login/page.tsx        # Login form
│   ├── layout.tsx            # Root layout (SessionProvider, Toaster)
│   └── api/
│       ├── auth/[...nextauth]/ # NextAuth handler
│       ├── chat/route.ts       # POST → /v1/chat/completions (streams back SSE)
│       ├── feedback/route.ts   # POST → /v1/feedback
│       └── history/
│           ├── route.ts        # GET → /v1/conversations
│           └── [id]/route.ts   # GET + DELETE → /v1/conversations/{id}
├── components/
│   ├── Chat/MessageBubble.tsx  # Message rendering + feedback thumbs
│   ├── Layout/Sidebar.tsx      # Chat history, new chat, sign out
│   └── ui/                     # shadcn/ui primitives (button, textarea, scroll-area…)
└── lib/
    ├── auth.ts                 # NextAuth config + mock credentials
    └── utils.ts                # cn() helper
```
