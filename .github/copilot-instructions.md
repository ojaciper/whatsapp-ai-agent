<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# WhatsApp AI Agent Dashboard - Development Guidelines

## Project Overview

This is a full-stack Next.js 14 application for managing WhatsApp conversations with AI-powered responses. The backend receives messages via Meta's webhook, processes them with OpenAI GPT-4, and stores them in Supabase. The frontend provides a real-time business dashboard.

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS, Supabase Client
- **Backend**: Next.js API Routes, Supabase Admin Client
- **Database**: Supabase (PostgreSQL)
- **AI**: OpenAI GPT-4
- **Auth**: Supabase Authentication

## Key Files & Their Purpose

### Backend
- `app/api/webhook/route.ts` - WhatsApp webhook endpoint (GET verification, POST message handling)
- `lib/whatsapp.ts` - WhatsApp Cloud API client functions
- `lib/supabase/server.ts` - Server-side Supabase client with service role key

### Frontend
- `app/auth/login/page.tsx` - Login page with email/password
- `app/auth/signup/page.tsx` - User registration page
- `app/dashboard/page.tsx` - Main dashboard layout
- `components/ConversationList.tsx` - Sidebar with searchable conversations
- `components/ChatThread.tsx` - Message display with real-time updates
- `components/Navbar.tsx` - Navigation bar with logout
- `lib/supabase/client.ts` - Client-side Supabase with anon key

### Configuration
- `supabase/schema.sql` - Database tables and RLS policies
- `AGENT_PROMPT.md` - System prompt for QuickShip customer support AI
- `.env.local.example` - Environment variables template

## Key Implementation Details

### Webhook Flow
1. GET request verifies webhook with `hub.verify_token`
2. POST receives Meta webhook payload (nested structure)
3. Parse phone number and message text
4. Load AGENT_PROMPT.md system prompt
5. Call OpenAI GPT-4 with user message
6. Store user message and AI response in Supabase (using service role key to bypass RLS)
7. Send response back via WhatsApp Cloud API

### Database Security
- Service role key used in API route to bypass RLS
- Anon key + authenticated session used in frontend
- RLS policies: service role has full access, authenticated users can read

### Real-Time Updates
- Dashboard subscribes to Supabase realtime channels
- ConversationList listens for new conversations
- ChatThread listens for new messages in current conversation

## Common Tasks

### Adding New Environment Variables
1. Add to `.env.local.example`
2. Add to `.env.local` (not in git)
3. Reference in code via `process.env.VARIABLE_NAME`

### Debugging Webhook Issues
- Check `console.log` and `console.error` in Vercel function logs
- Ensure `WHATSAPP_VERIFY_TOKEN` matches Meta configuration
- Verify webhook URL is HTTPS and publicly accessible

### Testing Webhook Locally
- Use ngrok: `ngrok http 3000`
- Update Meta webhook URL to ngrok URL
- Run `npm run dev`

### Adding Dashboard Features
- Use Supabase realtime subscriptions for live updates
- Query data with RLS policies (authenticated users can read all)
- Keep components in `components/` directory

## Code Style & Conventions

- Use TypeScript for all files
- Use modern React hooks (useState, useEffect, useRef)
- Add console.error() for Supabase operations on backend
- Add console.log() at start of webhook handlers
- Use dark theme classes: `bg-dark-bg`, `bg-dark-surface`, `border-dark-border`
- Format timestamps with `getTimeOnly()` helper

## Dependencies

Key packages:
- `next` - React framework
- `@supabase/supabase-js` - Frontend DB/auth client
- `openai` - OpenAI API client
- `axios` - HTTP client for WhatsApp API
- `tailwindcss` - CSS framework

## Deployment Checklist

- [ ] Copy `.env.local.example` to `.env.local` with actual values
- [ ] Run `supabase/schema.sql` to set up database
- [ ] Configure Meta webhook with production URL
- [ ] Verify all API keys are valid and have sufficient quota
- [ ] Run `npm run build` to verify production build
- [ ] Test webhook verification (GET request)
- [ ] Test message flow end-to-end

## Security Notes

- Never commit `.env.local` to git
- Service role key should only be used in API routes (server-side)
- Anon key safe for frontend (used with RLS policies)
- Always use HTTPS in production for webhook
- Implement rate limiting for webhook endpoint
