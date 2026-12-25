# Julius: an n8n Discord bot

Julius is an AI persona that chats in a Discord server. It reads recent history, remembers facts about members, can look things up, and replies in character.

## How it works

1. A webhook receives a Discord message.
2. An `If` node lets it through when the bot is mentioned or replied to, the message contains `julius`, or the message is exactly `JULIUS`. Matching is case-sensitive.
3. The bot shows a typing indicator.
4. The last 7 exchanges are read from Postgres.
5. An AI agent (`gpt-5.4-mini`) writes the reply.
6. The reply is sent to Discord and saved to history.

### Agent tools

| Tool | Purpose |
|---|---|
| `search_memory` | Looks up stored facts in Supabase |
| `save_memory` | Saves a new fact through a sub-workflow |
| `write support` | Retrieves prepared guidance on personal struggle |
| `Tavily MCP` | Web search |
| `Wikipedia` | Background facts |

## Requirements

-n8n ( local or web_hosted or VPS ) {keep in mind for local n8n , either use tunnelling to expose n8n or port forward your router ( not recommended . port forwarding your router is a very dicy thing to do . Can use tailscale too.
by far VPS will be much better option)
-discord account and bot token
-authentication tokens
-node.js , discord.js and discord listener 
-your own creativity

## Setup

1. Import `julius-bot.json` into n8n.
2. Select your Discord, Postgres, OpenAI, Supabase and Tavily credentials on the nodes that need them.
3. Replace the placeholders:
   - `YOUR_WEBHOOK_PATH`
   - `YOUR_BOT_USER_ID`
   - `YOUR_SAVE_MEMORY_WORKFLOW_ID`
4. Create the database tables:
   - `julius_history` with `message_id`, `human_name`, `human_message` and `julius_message`
   - `documents`, set up as a Supabase vector store
5. Create the save-memory sub-workflow (not included). It takes two inputs, `memory` and `session_id`.
6. Add your support material to the vector store.
7. Activate the workflow.
8. MUST HAVE A DISCORD LISTENER JS FILE RUNNING 24*7 to send it to webhook . ( very mandatory )

## Webhook payload

```json
{
  "content": "julius you there?",
  "displayName": "Alex",
  "messageId": "MESSAGE_ID",
  "channelId": "CHANNEL_ID",
  "guildId": "SERVER_ID",
  "mentionsBot": false,
  "isReplyToBot": false,
  "repliedToContent": ""
}
```

## Security

The webhook has no authentication. Keep its URL private, or add header authentication to the Webhook node and send that header from your listener. Never commit tokens or `.env` files.
