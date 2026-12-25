# Julius: an AI Discord bot built with n8n

A Discord persona that replies in character, remembers members and searches the web.

**Flow:** Discord → `index.js` → n8n webhook → AI agent (`gpt-5.4-mini`) → Discord

**Stack:** n8n, discord.js, OpenAI, Supabase, Postgres, Tavily, Wikipedia

## Workflow
![n8n workflow](workflow/Screenshot%202026-12-25%20231410.png)


## Setup
1. Import `julius-bot.json` into n8n, select your credentials and replace the `YOUR_...` placeholders.
2. Create the `julius_history` table and the `documents` vector store.
3. Create the save-memory sub-workflow (inputs: `memory`, `session_id`) and activate both workflows.
4. Copy `.env.example` to `.env` and fill it in.
5. Run:
   ```bash
   npm install discord.js dotenv
   node index.js
   ```

Enable **Message Content Intent** in the Discord Developer Portal.

## Security
Never commit `.env`. The webhook has no authentication, so keep its URL private.
