# 🃏 Card Clicker — Telegram Web App

A card-matching memory game built as a Telegram Web App. Players flip cards to find matching pairs across multiple levels, earning scores, combos, and stars. Complete all levels to reveal a secret key.

**Bot:** [@card_clicker_bot](https://t.me/card_clicker_bot)

## Features

- **Multi-level gameplay** — Progressive difficulty from 4 to 8 pairs per level
- **Score & combo system** — Earn points for matches with streak bonuses (up to 5x combo)
- **Star ratings** — 1–3 stars per level based on performance
- **7 emoji packs** — Fruits, Animals, Sports, Food, Nature, Travel, Symbols
- **Custom images** — Up to 8 image URLs as card faces (failed loads auto-ignored)
- **Confetti effects** — Celebratory particles on level completion
- **Save & resume** — Progress saved via CloudStorage (v6.9+) or localStorage fallback
- **Game editor** — Built-in form/JSON editor to create and share custom games
- **i18n** — English and Russian language support
- **Telegram integration** — BackButton, HapticFeedback, MainButton, sharing via `switchInlineQuery`

## Architecture

```
┌─────────────┐       ┌──────────────────────────────────┐
│  Editor UI  │──POST─▶  Cloudflare Worker + KV          │
│             │◀─ id ──│  card-clicker-config.workers.dev │
└─────┬───────┘       └──────────────┬───────────────────┘
      │                              │
      ▼                              │ GET /:id
t.me/card_clicker_bot/app?startapp=ID│
      │                              │
      ▼                              ▼
┌─────────────────────────────────────────┐
│  Mini App (GitHub Pages)                │
│  reads start_param → fetches config     │
│  from worker → starts game              │
└─────────────────────────────────────────┘
```

### How sharing works

1. User creates a game in the editor
2. Editor POSTs the config JSON to the Cloudflare Worker
3. Worker stores it in KV and returns an 8-character short ID
4. Editor generates a link: `https://t.me/card_clicker_bot/app?startapp=SHORT_ID`
5. When someone opens the link, Telegram launches the Mini App with `start_param = SHORT_ID`
6. The app fetches the full config from the worker and starts the game

## Config Format

```json
{
  "keys": ["secret-key-one", "another-key"],
  "keysSeparator": "-",
  "successMessage": "Congratulations!\nYou found the keys!",
  "lang": "en",
  "cardStyle": "animals",
  "customImages": ["https://example.com/img1.png", "https://example.com/img2.png"]
}
```

| Field | Required | Description |
|-------|----------|-------------|
| `keys` | Yes | Array of secret keys to reveal |
| `keysSeparator` | Yes | Character to split keys into level segments |
| `successMessage` | No | Message shown on game completion |
| `lang` | No | `"en"` or `"ru"` (default: `"en"`) |
| `cardStyle` | No | Emoji pack name or `"custom"` (default: `"fruits"`) |
| `customImages` | No | Array of image URLs, up to 8 (used when `cardStyle` is `"custom"`) |

## Project Structure

```
src/
├── App.jsx              # Main app with screen routing
├── i18n.js              # Translation strings (en/ru)
├── main.jsx             # Entry point
├── components/
│   ├── Card.jsx         # Flip card with animation
│   ├── GameBoard.jsx    # Card grid layout
│   ├── GameHeader.jsx   # Level info, timer, progress bar, combo
│   ├── LevelComplete.jsx # Stars, score, key reveal
│   ├── FinalScreen.jsx  # Victory screen with full key
│   ├── GameOver.jsx     # Retry / main menu
│   ├── StartScreen.jsx  # Start, continue, create game
│   ├── EditorScreen.jsx # Game config editor
│   └── LangSwitch.jsx   # Language toggle
├── config/
│   └── levels.js        # Emoji packs & level generation
├── hooks/
│   ├── useGame.js       # Core game state machine
│   └── useTelegram.js   # Telegram API wrapper
└── utils/
    └── secretKey.js     # Base64url encode/decode, worker URL

worker/
├── wrangler.toml        # Cloudflare Worker config
└── src/
    └── index.js         # Config storage API (POST + GET)
```

## Development

```bash
npm install
npm run dev
```

Open with a `?config=` parameter to load a game locally:

```
http://localhost:5173/?config=eyJrZXlzIjpbInRlc3Qta2V5Il0sImtleXNTZXBhcmF0b3IiOiItIn0
```

Or use the built-in editor (click "Create your own game" on the start screen).

> **Note:** When running locally, the editor generates `t.me` bot links (same as production) as long as the Cloudflare Worker is reachable. If the worker is unreachable, it falls back to a localhost direct link.

## Build & Deploy

```bash
npm run build    # output in dist/
```

Deployed automatically to GitHub Pages via `.github/workflows/deploy.yml` on push to `main`.

### Worker Deployment

```bash
cd worker
wrangler login
wrangler kv namespace create configs   # note the ID
# update wrangler.toml with the KV namespace ID
wrangler deploy
```

## Telegram Setup

1. Create bot via [@BotFather](https://t.me/BotFather)
2. `/newapp` → set Web App URL to your GitHub Pages domain
3. Note the app short name (e.g., `app`) — creates links like `t.me/bot_name/app`
4. Share games via `t.me/bot_name/app?startapp=CONFIG_ID`

### Version Compatibility

| Feature | Min Version |
|---------|-------------|
| Basic gameplay | Any |
| CloudStorage | 6.9 |
| Share (switchInlineQuery) | 6.2 |

## Tech Stack

- **React 18** + **Vite 6** — frontend
- **Cloudflare Workers + KV** — config storage API (free tier)
- **canvas-confetti** — particle effects
- **Telegram Web App SDK** — bot integration
- No TypeScript, no router — lightweight SPA
