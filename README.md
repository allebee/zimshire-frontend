# ZimShire Frontend

A highly optimized, production-ready React/Next.js frontend engineered for the ZimShire AI investment research platform. It leverages the Vercel AI SDK to seamlessly consume an OpenAI-compatible SSE stream from our FastAPI backend, ensuring native 60fps streaming and zero DOM-latency.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS (v4) with dark-mode native Glassmorphism + shadcn/ui components
- **Streaming State**: Vercel AI SDK (`useChat`)
- **Authentication**: NextAuth.js
- **Markdown & Tables**: `react-markdown` + `remark-gfm`
- **Animations**: Framer Motion
- **Caching**: SWR (Stale-While-Revalidate) for high-performance sidebar loading

## Core Features

- **Blazing Fast Streaming**: Engineered with a custom SSE-stream parser mapped directly to React state. Components are heavily memoized (`React.memo`) to prevent re-parsing heavy Markdown objects, achieving native zero-latency typing.
- **Dynamic "Thinking" Badges**: Listens to LangGraph `"status"` packets from the backend and translates them into an animated pulse ring (`Loader2`) directly above the active chat to provide deep transparency on the AI's research cycle.
- **Agent Memory**: Fully synchronized SQL conversations! Chats are intelligently named based on initial queries and perfectly handle `CASCADE` deletions through native UI trash toggles.
- **NextAuth Secure Proxy**: Fully offloads key management by utilizing Next.js intermediate `/api/*` proxies. It intercepts unauthenticated requests and natively injects the hidden server `BACKEND_API_KEY` to protect backend secrets from the browser context.
- **Thumbs Integration**: Hover-activated positive/negative rating widgets routed seamlessly to the FastAPI database to collect AI performance metrics directly inline.

## Local Setup

### Prerequisites

You must be running the FastAPI backend locally beforehand. Make sure your `.env.local` is set up with the corresponding API keys for the backend proxy:

```env
BACKEND_API_KEY=zimshire-dev-secret
NEXTAUTH_SECRET=your-nextauth-secret-string
NEXTAUTH_URL=http://localhost:3000
```

### Installation

```bash
# Install packages
npm install

# Run the dev server
npm run dev
```

The server will automatically boot up at `http://localhost:3000`. Hot-reloading is fully supported and React Server Components are natively utilized across proxy endpoints.
