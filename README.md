# 🛡️ Discord Security Bot

Anti-nuke and anti-VC-raid protection bot built with discord.js v14.

---

## Features

### Anti-Nuke
| Threat | Threshold | Action |
|---|---|---|
| Mass channel deletion | 3 in 10s | Ban + strip roles |
| Mass role deletion | 3 in 10s | Ban + strip roles |
| Mass bans | 5 in 10s | Ban + strip roles |
| Dangerous perm grant | 2 in 10s | Ban + strip roles |

### Anti-Raid
| Threat | Threshold | Action |
|---|---|---|
| Mass joins | 10 in 10s | Enable raid mode |
| New accounts (during raid) | Any | Kick |
| VC hopping | 5 joins in 8s | Disconnect + 10min timeout |
| Mass mentions | 8 mentions in 10s | Delete msg + 30min timeout |

---

## Setup

### 1. Create your bot
1. Go to https://discord.com/developers/applications
2. New Application → Bot → Reset Token → copy it
3. Enable **Server Members Intent**, **Message Content Intent**, **Presence Intent**
4. Invite URL: OAuth2 → URL Generator → `bot` + `applications.commands` → permissions: Administrator

### 2. Install
```bash
npm install
cp .env.example .env
# Fill in DISCORD_TOKEN, CLIENT_ID, and optionally GUILD_ID
```

### 3. Register slash commands
```bash
npm run deploy
```

### 4. Start the bot
```bash
npm start
# or for development with auto-restart:
npx nodemon index.js
```

---

## Slash Commands

| Command | Permission | Description |
|---|---|---|
| `/setup #channel` | Admin | Set the log channel |
| `/whitelist adduser @user` | Admin | Whitelist a user |
| `/whitelist removeuser @user` | Admin | Remove user from whitelist |
| `/whitelist addrole @role` | Admin | Whitelist a role |
| `/whitelist removerole @role` | Admin | Remove role from whitelist |
| `/whitelist list` | Admin | Show all whitelisted entries |
| `/raidmode on/off` | Admin | Manually toggle raid mode |
| `/status` | Manage Server | View bot status |

---

## Important Notes

- **Whitelist your admins** using `/whitelist adduser` before someone triggers a false positive
- The bot needs **Administrator** permission and its role must be **above** all other roles to be able to strip roles and ban
- Guild config is stored in the `data/` folder as JSON files per guild
- All thresholds can be tuned in `modules/antiNuke.js` and `modules/antiRaid.js`
