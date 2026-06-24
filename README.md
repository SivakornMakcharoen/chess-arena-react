# ♟ Chess Arena — React + Vite

แปลงจาก Vanilla HTML/JS เป็น **React 18 + Vite** โดยใช้ `useReducer` สำหรับ state management

---

## โครงสร้างโปรเจกต์

```
chess-arena/
├── index.html                  # Entry point HTML
├── vite.config.js              # Vite configuration
├── package.json
└── src/
    ├── main.jsx                # React root render
    ├── App.jsx                 # Root router (useReducer global state)
    ├── index.css               # Global styles (CSS variables, dark theme)
    │
    ├── engine/
    │   └── chess.js            # Chess logic (pure JS, no deps)
    │                           # - Move generation, validation
    │                           # - Check/checkmate/stalemate detection
    │                           # - Castling, en passant, promotion
    │                           # - Minimax AI with alpha-beta pruning
    │                           # - ELO-style bot difficulty
    │
    ├── utils/
    │   └── storage.js          # localStorage helpers (players, ratings, tiers)
    │
    ├── components/             # Reusable UI components
    │   ├── Topbar.jsx          # Navigation bar
    │   ├── ChessBoard.jsx      # 8x8 board renderer
    │   └── Modal.jsx           # Generic modal overlay
    │
    └── pages/                  # One component per screen
        ├── LoginPage.jsx       # Player 1 login
        ├── MenuPage.jsx        # Main menu (6 modes)
        ├── HintPage.jsx        # Choose hint / serious mode
        ├── LoginP2Page.jsx     # Player 2 login (2P mode)
        ├── BoardPage.jsx       # Game board (1P / 2P / Whiteboard)
        ├── RankingPage.jsx     # Leaderboard + tier display
        └── CustomPage.jsx      # Build/Join online room (placeholder)
```

---

## State Architecture

### Global (App.jsx — useReducer)
```js
{
  page: 'login' | 'menu' | 'hint' | 'login-p2' | 'board' | 'ranking' | 'custom',
  player1: { email, nick, rating, wins, losses, draws },
  player2: { ... },
  gameMode: '1p' | '2p' | 'whiteboard' | 'custom',
  hintMode: boolean,
}
```

### Game (BoardPage.jsx — useReducer)
```js
{
  board: Piece[][],        // 8x8 grid
  turn: 'w' | 'b',
  castling: { wK, wQR, wKR, bK, bQR, bKR },
  enPassant: [row, col] | null,
  halfMoves: number,
  fullMoves: number,
  history: Move[],
  capturedWhite: Piece[],
  capturedBlack: Piece[],
  over: { winner, reason } | null,
  inCheck: boolean,
}
```

---

## ติดตั้งและรัน

```bash
npm install
npm run dev
```

Build สำหรับ production:
```bash
npm run build
npm run preview
```

---

## Features

| Feature | Status |
|---|---|
| 1 Player vs AI | ✅ Minimax + Alpha-Beta (depth 1–4) |
| 2 Players local | ✅ |
| Hint Mode | ✅ Legal move highlights |
| Check/Checkmate/Stalemate | ✅ |
| Castling | ✅ |
| En Passant | ✅ |
| Pawn Promotion | ✅ Modal เลือกหมาก |
| Rating System | ✅ ELO calculation |
| Leaderboard | ✅ localStorage |
| Tier System | ✅ Beginner → Grandmaster |
| Custom/Online Room | ⚠️ UI พร้อม, ต้องเชื่อม Firebase/Socket.io |

---

## เพิ่ม Realtime (Custom Mode)

ติดตั้ง Firebase:
```bash
npm install firebase
```

แล้วเพิ่มใน `CustomPage.jsx` และ `BoardPage.jsx` ด้วย Firestore/Realtime DB
