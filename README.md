# Note Keber

An AI-assisted rich-text document editor where you attach plain-text knowledge notes to each document and collaborate with OpenAI to read, cite, and edit directly alongside you.

## Tech Stack

- **Next.js 15 (App Router, TypeScript)**
- **Tailwind CSS v4**
- **Tiptap v2** (rich-text editor + selection-aware AI bubble menu)
- **Convex** (realtime database + serverless actions + HTTP routes)
- **Convex Auth (`@convex-dev/auth`)** (`Password` email/password authentication + Next.js middleware)
- **OpenAI SDK + Zod Structured Outputs** (runs server-side in a Convex `"use node"` action)

## Pages

- `/` — Landing page
- `/auth` — Login / Sign up page (Convex Auth `Password` provider)
- `/dashboard` — Protected document dashboard (create, search, open, rename, delete)
- `/documents/[id]` — 3-pane document editor (Knowledge sidebar, Tiptap rich-text editor, OpenAI chat sidebar)

## Setup Instructions

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start Convex and link your project**

   ```bash
   npx convex dev
   ```

   This generates `convex/_generated/*` and populates `NEXT_PUBLIC_CONVEX_URL` in `.env.local`.

3. **Initialize Convex Auth keys & site URL**

   ```bash
   npx @convex-dev/auth
   ```

   Or set them manually in your Convex deployment:

   ```bash
   npx convex env set SITE_URL http://localhost:3000
   ```

   (Follow the official `@convex-dev/auth` guide to generate `JWT_PRIVATE_KEY` and `JWKS` if not using the interactive helper.)

4. **Configure OpenAI in Convex**

   ```bash
   npx convex env set OPENAI_API_KEY "sk-..."
   # Optional: override the default model (gpt-4o-mini)
   npx convex env set OPENAI_MODEL "gpt-4o-mini"
   ```

5. **Run the Next.js dev server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.
