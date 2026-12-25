require('dotenv').config();
const { Client, GatewayIntentBits, Partials } = require('discord.js');

// Names the bot answers to (comma separated), read from .env
const BOT_NAMES = (process.env.BOT_NAMES || 'julius,nastenka')
  .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel] // required for DMs
});

client.once('clientReady', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;
  if (!msg.content?.trim()) return; // skip image-only or sticker-only messages

  const isDM = !msg.guild;

  // Name: server nickname > display name > username (max 32 chars)
  const displayName = (msg.member?.displayName ?? msg.author.displayName ?? msg.author.username).slice(0, 32);

  // --- Reply detection ---
  let isReplyToBot = false;
  let repliedToContent = null;

  if (msg.reference?.messageId) {
    try {
      const ref = await msg.fetchReference();
      repliedToContent = ref.content?.slice(0, 500) || null;
      isReplyToBot = ref.author.id === client.user.id;
    } catch (e) {
      // original message was deleted or the fetch failed, ignore
    }
  }

  // --- Mentioned or called by name ---
  const lower = msg.content.toLowerCase();
  const mentionsBot =
    msg.mentions.users.has(client.user.id) ||
    BOT_NAMES.some(n => lower.includes(n));

  console.log(
    `[${isDM ? 'DM ' : ''}${msg.author.username}]${isReplyToBot ? ' (reply to bot)' : ''}${mentionsBot ? ' (mentions bot)' : ''}: ${msg.content}`
  );

  try {
    const res = await fetch(process.env.N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: msg.content,
        username: msg.author.username,
        displayName,
        userId: msg.author.id,
        messageId: msg.id,
        channelId: msg.channel.id,
        guildId: msg.guild?.id ?? null,
        isDM,
        isReplyToBot,
        repliedToContent,
        mentionsBot,
        directed: isDM || isReplyToBot || mentionsBot // talking to the bot directly?
      }),
      signal: AbortSignal.timeout(30000)
    });

    if (!res.ok) {
      console.error('n8n returned status', res.status);
      return;
    }

    const data = await res.json();

    if (data.reply) {
      // Remove mention-like tokens sent by the LLM (<@123>, <@!123>, <!@>)
      let cleaned = String(data.reply).replace(/<[@!&]*\d*>/g, '').trim();

      if (!cleaned) {
        console.log('Empty reply from n8n, skipping. Raw:', JSON.stringify(data.reply));
        return;
      }

      if (cleaned.length > 1900) cleaned = cleaned.slice(0, 1900) + '...'; // Discord limit is 2000
      await msg.reply({ content: cleaned, allowedMentions: { repliedUser: true } });
    }
  } catch (err) {
    console.error('Relay error:', err.message);
  }
});

client.login(process.env.DISCORD_TOKEN);

/*
  You need a .env file in this folder. Save your values like this:

  DISCORD_TOKEN=your_discord_bot_token
  N8N_WEBHOOK_URL=https://your-instance.app.n8n.cloud/webhook/your-webhook-path
  BOT_NAMES=julius,nastenka

  Put real values only in .env. Never push .env to GitHub.
*/
