# ⚡ MyBot — Custom Discord Bot + Dashboard

A full-featured Discord bot with a web dashboard, built with Discord.js v14 and Express.

---

## 📁 Project Structure

```
discord-bot/
├── bot/
│   ├── commands/
│   │   ├── moderation/     ← ban, kick, mute, warn, purge, etc.
│   │   ├── utility/        ← userinfo, serverinfo, avatar, embed, poll
│   │   └── fun/            ← 8ball, random (coinflip, dice, number, choose)
│   ├── events/             ← ready, interactionCreate, guildMemberAdd/Remove
│   ├── utils/
│   │   ├── GuildModel.js   ← MongoDB schema
│   │   └── helpers.js      ← Shared utilities
│   ├── index.js            ← Bot entry point
│   └── deploy-commands.js  ← Register slash commands
├── dashboard/
│   ├── public/css/main.css ← Dashboard styles
│   ├── routes/             ← Express routes
│   ├── views/              ← EJS templates
│   └── index.js            ← Dashboard server
├── .env.example
├── package.json
└── README.md
```

---

## 🚀 Setup Guide

### 1. Create your Discord Application

1. Go to https://discord.com/developers/applications
2. Click **New Application** → give it a name
3. Go to **Bot** tab → click **Add Bot**
4. Copy your **Bot Token** (keep this secret!)
5. Under **Privileged Gateway Intents**, enable:
   - ✅ Server Members Intent
   - ✅ Message Content Intent
6. Go to **OAuth2 → General**:
   - Add redirect: `http://localhost:3000/auth/discord/callback`
   - Copy your **Client ID** and **Client Secret**

### 2. Install Dependencies

```bash
cd discord-bot
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and fill in:
```
DISCORD_TOKEN=your_bot_token
CLIENT_ID=your_client_id
CLIENT_SECRET=your_client_secret
SESSION_SECRET=any_random_string_here
CALLBACK_URL=http://localhost:3000/auth/discord/callback
MONGODB_URI=mongodb://localhost:27017/discordbot
PORT=3000
```

> **MongoDB**: Install from https://www.mongodb.com/try/download/community
> Or use a free cloud DB at https://www.mongodb.com/atlas (free tier available)

### 4. Deploy Slash Commands

```bash
npm run deploy
```

> ⚠️ Global commands take up to **1 hour** to appear in Discord.
> For instant testing, modify `deploy-commands.js` to use guild commands:
> ```js
> // Replace this line:
> await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
> // With this (replace GUILD_ID with your server ID):
> await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, 'YOUR_GUILD_ID'), { body: commands });
> ```

### 5. Invite the Bot

Replace `YOUR_CLIENT_ID` and open this URL:
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot%20applications.commands
```

> Using `permissions=8` gives Administrator. For production, use specific permissions instead.

### 6. Run the Bot

```bash
# Terminal 1 — Start the bot
npm run bot

# Terminal 2 — Start the dashboard
npm run dashboard
```

Dashboard will be at **http://localhost:3000**

---

## 🛡️ Commands Reference

### Moderation
| Command | Description | Permission |
|---------|-------------|------------|
| `/ban` | Ban a member | Ban Members |
| `/unban` | Unban by user ID | Ban Members |
| `/kick` | Kick a member | Kick Members |
| `/mute` | Timeout a member (e.g. `10m`, `1h`, `7d`) | Moderate Members |
| `/unmute` | Remove timeout | Moderate Members |
| `/warn` | Warn a member | Moderate Members |
| `/warnings list` | View warnings for a user | Moderate Members |
| `/warnings clear` | Clear all warnings | Moderate Members |
| `/warnings remove` | Remove specific warning | Moderate Members |
| `/purge` | Bulk delete messages (max 100) | Manage Messages |
| `/slowmode` | Set channel slowmode | Manage Channels |
| `/lock channel` | Lock a channel | Manage Channels |
| `/lock unlock` | Unlock a channel | Manage Channels |
| `/role add` | Add role to member | Manage Roles |
| `/role remove` | Remove role from member | Manage Roles |
| `/role info` | Get role information | Manage Roles |
| `/nickname` | Change/reset a member's nickname | Manage Nicknames |

### Utility
| Command | Description |
|---------|-------------|
| `/userinfo` | Detailed user information |
| `/serverinfo` | Server statistics and info |
| `/avatar` | Get user's avatar (global + server) |
| `/embed` | Send a custom embed message |
| `/poll` | Create a reaction poll (up to 10 options) |

### Fun
| Command | Description |
|---------|-------------|
| `/8ball` | Ask the magic 8-ball |
| `/random coinflip` | Flip a coin |
| `/random dice` | Roll dice (custom sides + count) |
| `/random number` | Random number in a range |
| `/random choose` | Choose between options |

---

## 🌐 Dashboard Features

- **Welcome System** — Enable/disable, set channel, customize message, embed support, DM on join
- **Goodbye System** — Goodbye messages when members leave
- **Moderation Settings** — Mod log channel, anti-spam, anti-invite
- **Auto Role** — Assign a role automatically when members join
- **Embed Sender** — Live preview of embeds before sending

---

## 🔧 Adding More Commands

Create a new file in `bot/commands/<category>/yourcommand.js`:

```js
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('yourcommand')
    .setDescription('Does something cool'),

  async execute(interaction) {
    await interaction.reply('Hello!');
  }
};
```

Then run `npm run deploy` to register it.

---

## 🗒️ Welcome Message Variables

Use these in your welcome/goodbye messages:
- `{user}` — Mentions the user (@Username)
- `{username}` — Username without mention
- `{server}` — Server name
- `{count}` — Current member count

---

## 📦 Tech Stack

- **Discord.js v14** — Bot framework
- **Express** — Dashboard web server
- **Passport + passport-discord** — OAuth2 login
- **Mongoose + MongoDB** — Database for guild settings
- **EJS** — Dashboard templating

---

## 🔒 Security Notes

- Never commit your `.env` file
- Add `.env` to your `.gitignore`
- For production: use HTTPS, a proper session store (like `connect-mongo`), and environment variables from your host
- Don't use Administrator permission in production — use specific permissions only
