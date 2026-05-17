# 🃏 Match Pairs — Telegram Web App

A card-matching memory game built as a Telegram Web App. Players flip cards to find matching pairs across multiple levels, earning scores, combos, and stars. Complete all levels to reveal a secret key.

## Features

- **Multi-level gameplay** — Progressive difficulty from 4 to 8 pairs per level
- **Score & combo system** — Earn points for matches with streak bonuses (up to 5x combo)
- **Star ratings** — 1–3 stars per level based on performance
- **7 emoji packs** — Fruits, Animals, Sports, Food, Nature, Travel, Symbols
- **Custom images** — Supply your own image URLs as card faces
- **Confetti effects** — Celebratory particles on level completion
- **Save & resume** — Progress saved via CloudStorage (v6.9+) or localStorage fallback
- **Game editor** — Built-in form/JSON editor to create and share custom games
- **i18n** — English and Russian language support
- **Telegram integration** — BackButton, HapticFeedback, MainButton, sharing via `switchInlineQuery`

## How It Works

Game configuration is delivered via a base64url-encoded JSON parameter:
- Telegram: `tgWebAppStartParam`
- Browser: `?config=` query parameter

The config defines secret keys, a separator, success message, language, card style, and optional custom images. The game generates levels from key segments — each level reveals a part of the secret.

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
| `customImages` | No | Array of image URLs (used when `cardStyle` is `"custom"`) |

## Project Structure

```
src/
├── App.jsx              # Main app with screen routing
├── App.css              # Global styles & overlays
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
    └── secretKey.js     # Base64url encode/decode config
```

## Development

```bash
npm install
npm run dev
```

Open with a `?config=` parameter to load a game, e.g.:

```
http://localhost:5173/?config=eyJrZXlzIjpbInRlc3Qta2V5Il0sImtleXNTZXBhcmF0b3IiOiItIn0
```

Or use the built-in editor (click "Create your own game" on the start screen).

## Build

```bash
npm run build
```

Output is in the `dist/` folder, ready to deploy as a static site.

## Telegram Web App Setup

1. Create a bot via [@BotFather](https://t.me/BotFather)
2. Set the Web App URL to your deployed `dist/` folder
3. Send game links with the config as `start_param` (base64url-encoded)

### Version Compatibility

| Feature | Min Version |
|---------|-------------|
| Basic gameplay | Any |
| CloudStorage | 6.9 |
| Share (switchInlineQuery) | 6.2 |

## Tech Stack

- **React 18** + **Vite 6**
- **canvas-confetti** for particle effects
- **Telegram Web App SDK** (loaded via script tag)
- No TypeScript, no router — pure lightweight SPA
