# NeuroDesk Frontend

Next.js 14 app for NeuroDesk. Authenticated UI to upload PDFs, start a chat per document, browse chat history, and provide feedback on answers. Works against the FastAPI backend.

## Stack

- Next.js App Router (React 18)
- TypeScript
- Axios with interceptors (`lib/http.ts`)
- Zustand for auth persistence (`store/auth.ts`)
- React Hook Form + Zod for forms
- @tanstack/react-query for data fetching and caching
- Tailwind CSS / shadcn/ui button

## Environment

Create `.env.local`:
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

## Setup & Run

```
pnpm install   # or npm install / yarn
pnpm dev       # or npm run dev
```

The app expects the backend running at `NEXT_PUBLIC_API_BASE_URL`.

## App Structure

- `app/(auth)/login` and `app/(auth)/signup`: public auth pages
- `app/(protected)/app/new`: upload a PDF and start a chat
- `app/(protected)/app/chat/[docId]`: chat UI for a specific document collection
- `lib/api.ts`: API helpers for JSON and file uploads
- `lib/http.ts`: Axios instance with auth token injection and error normalization
- `store/auth.ts`: persisted auth store `{ token, user }`

## Flows

1) Signup → Login → token persisted to `localStorage` via Zustand
2) Upload PDF (`/documents/upload`) → backend creates a user-specific Chroma collection
3) Redirect to `/app/chat/[docId]` where `docId` is the collection name
4) Ask questions via `/ai/ask?query=...&collection_name=...`
5) History is loaded via `/documents/{collection_name}/messages` with infinite pagination
6) Provide thumbs up/down: `/ai/ask/feedback`

## Scripts

```
pnpm dev
pnpm build
pnpm start
```

## Notes

- Ensure CORS in the backend allows the frontend origin (`http://localhost:3000` by default)
- Only PDF uploads are supported, up to 10MB
- The backend supports OpenAI or Google Gemini LLMs (configure env vars)

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
