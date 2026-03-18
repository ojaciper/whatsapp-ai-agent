# WhatsApp AI Agent Dashboard

A full-stack Next.js 14 application that provides a business dashboard for managing WhatsApp conversations powered by OpenAI GPT-4.

## Features

- **WhatsApp Webhook Integration**: Receives messages from Meta's WhatsApp Cloud API
- **AI-Powered Responses**: Uses OpenAI GPT-4 to generate contextual customer support responses
- **Real-Time Dashboard**: View all conversations and message threads in real-time
- **User Authentication**: Email/password authentication with Supabase
- **Persistent Storage**: All conversations and messages stored in Supabase PostgreSQL
- **Dark Theme UI**: Modern, clean dark theme interface with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL) with Row-Level Security
- **AI**: OpenAI GPT-4
- **Authentication**: Supabase Auth
- **Real-Time**: Supabase Realtime Subscriptions

## Setup Instructions

### 1. Clone and Install

```bash
npm install
```

### 2. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your credentials:

```bash
cp .env.local.example .env.local
```

Required environment variables:
- `WHATSAPP_ACCESS_TOKEN` - Meta WhatsApp Business Account token
- `WHATSAPP_PHONE_NUMBER_ID` - Your WhatsApp Business phone number ID
- `WHATSAPP_VERIFY_TOKEN` - Custom webhook verification token (choose any string)
- `OPENAI_API_KEY` - OpenAI API key
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (used for webhook)

### 3. Supabase Setup

1. Create a Supabase project at https://supabase.com
2. Run the SQL from `supabase/schema.sql` in the Supabase SQL Editor to create tables and RLS policies
3. Copy your project URL and keys to `.env.local`

### 4. WhatsApp Configuration

1. Set up a Meta Business Account and WhatsApp Business Account
2. Create a test app and configure the webhook:
   - Webhook URL: `https://yourdomain.com/api/webhook`
   - Verify Token: The value you set in `WHATSAPP_VERIFY_TOKEN`
3. Subscribe to the `messages` webhook field

### 5. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Project Structure

```
whatsapp-ai-agent/
├── app/
│   ├── api/
│   │   └── webhook/
│   │       └── route.ts          # WhatsApp webhook endpoint
│   ├── auth/
│   │   ├── login/
│   │   │   └── page.tsx          # Login page
│   │   └── signup/
│   │       └── page.tsx          # Signup page
│   ├── dashboard/
│   │   └── page.tsx              # Main dashboard
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home/redirect page
│   └── globals.css               # Global styles
├── components/
│   ├── Navbar.tsx                # Navigation bar
│   ├── ConversationList.tsx       # Conversation sidebar
│   └── ChatThread.tsx            # Message display
├── lib/
│   ├── helpers.ts                # Utility functions
│   ├── whatsapp.ts               # WhatsApp API client
│   └── supabase/
│       ├── client.ts             # Client-side Supabase
│       └── server.ts             # Server-side Supabase (service role)
├── supabase/
│   └── schema.sql                # Database schema
├── public/                        # Static assets
├── AGENT_PROMPT.md               # AI system prompt
├── .env.local.example            # Environment template
├── tsconfig.json                 # TypeScript config
├── tailwind.config.ts            # Tailwind CSS config
├── next.config.js                # Next.js config
└── package.json                  # Dependencies
```

## API Endpoints

### GET /api/webhook
Webhook verification endpoint for Meta's subscription challenge.

**Query Parameters:**
- `hub.mode` - Should be "subscribe"
- `hub.verify_token` - Your custom verify token
- `hub.challenge` - Challenge string to echo back

### POST /api/webhook
Receives incoming WhatsApp messages and processes them with OpenAI.

**Expected Meta Webhook Payload:**
```json
{
  "entry": [{
    "changes": [{
      "value": {
        "messages": [{
          "from": "+1234567890",
          "text": { "body": "User message" }
        }]
      }
    }]
  }]
}
```

## Dashboard Features

- **Conversation List**: View all conversations with phone numbers and last update time
- **Search/Filter**: Filter conversations by phone number
- **Real-Time Updates**: Messages update instantly as they arrive
- **Message History**: View full conversation history with timestamps
- **User Authentication**: Secure login/signup with email and password

## Database Schema

### conversations table
- `id` (UUID) - Primary key
- `phone_number` (TEXT, UNIQUE) - Customer phone number
- `created_at` (TIMESTAMP) - Creation timestamp
- `updated_at` (TIMESTAMP) - Last update timestamp

### messages table
- `id` (UUID) - Primary key
- `conversation_id` (UUID, FK) - Reference to conversations
- `role` (TEXT) - Either 'user' or 'assistant'
- `content` (TEXT) - Message content
- `created_at` (TIMESTAMP) - Creation timestamp

## Security

- **Row-Level Security**: RLS policies ensure service role has full access, authenticated users can only read
- **Service Role Key**: API route uses service role key to bypass RLS for database writes
- **Anon Key + Session**: Frontend uses anon key with authenticated user session
- **HTTPS Only**: Webhook endpoint should be accessed over HTTPS in production

## Logging

The webhook includes detailed console logging for debugging:
- Webhook verification attempts
- Incoming messages and phone numbers
- OpenAI API calls and responses
- Supabase database operations with error details
- WhatsApp API responses

All logs appear in Vercel function logs in production.

## Troubleshooting

### Webhook not receiving messages
- Verify `WHATSAPP_VERIFY_TOKEN` matches Meta's configuration
- Check webhook URL is publicly accessible and HTTPS
- Verify subscription is active in Meta Dashboard

### Messages not saving to database
- Check Supabase credentials in `.env.local`
- Verify RLS policies are correctly set up
- Check console logs for Supabase errors

### AI responses not being sent
- Verify `OPENAI_API_KEY` is valid
- Check OpenAI account has API credits
- Verify `AGENT_PROMPT.md` exists in project root

## Future Enhancements

- [ ] Message analytics and statistics
- [ ] Conversation export (CSV/PDF)
- [ ] Custom system prompts per conversation
- [ ] Message search across all conversations
- [ ] Typing indicators
- [ ] Message reactions/emoji support
- [ ] Team collaboration features

## License

MIT

## Documentation

For more details, see the inline comments in the code and Supabase documentation.
