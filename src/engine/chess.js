// ── Chess Engine (pure functions) ────────────────────────────────
// Full chess rules: move generation, validation, check/checkmate, AI

export const PIECES = {
  // White
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  // Black
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
}

export const PIECE_VALUES = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 }

export function createInitialBoard() {
  const b = Array(8).fill(null).map(() => Array(8).fill(null))
  const backRow = ['R','N','B','Q','K','B','N','R']
  backRow.forEach((p, c) => {
    b[0][c] = 'b' + p
    b[7][c] = 'w' + p
  })
  for (let c = 0; c < 8; c++) {
    b[1][c] = 'bP'
    b[6][c] = 'wP'
  }
  return b
}

export function createInitialState() {
  return {
    board: createInitialBoard(),
    turn: 'w',
    castling: { wK: true, wQR: true, wKR: true, bK: true, bQR: true, bKR: true },
    enPassant: null,       // square that can be captured en passant [row, col]
    halfMoves: 0,
    fullMoves: 1,
    history: [],
    capturedWhite: [],     // pieces captured FROM white (by black)
    capturedBlack: [],     // pieces captured FROM black (by white)
  }
}

export function getColor(piece) {
  return piece ? piece[0] : null
}

export function getType(piece) {
  return piece ? piece[1] : null
}

export function opponent(color) {
  return color === 'w' ? 'b' : 'w'
}

// Returns array of pseudo-legal moves [row, col] for piece at [r, c]
export function getPseudoMoves(board, r, c, state) {
  const piece = board[r][c]
  if (!piece) return []
  const color = getColor(piece)
  const type = getType(piece)
  const moves = []

  function addIfValid(nr, nc, capture = true, mustCapture = false) {
    if (nr < 0 || nr > 7 || nc < 0 || nc > 7) return false
    const target = board[nr][nc]
    if (target && getColor(target) === color) return false
    if (mustCapture && !target) return false
    if (!target && mustCapture) return false
    if (!capture && target) return false
    moves.push([nr, nc])
    return !target // true = can continue sliding
  }

  switch (type) {
    case 'P': {
      const dir = color === 'w' ? -1 : 1
      const startRow = color === 'w' ? 6 : 1
      // forward
      if (!board[r + dir]?.[c]) {
        moves.push([r + dir, c])
        if (r === startRow && !board[r + 2 * dir]?.[c])
          moves.push([r + 2 * dir, c])
      }
      // captures
      for (const dc of [-1, 1]) {
        const nr = r + dir, nc = c + dc
        if (nr >= 0 && nr <= 7 && nc >= 0 && nc <= 7) {
          const t = board[nr][nc]
          if (t && getColor(t) !== color) moves.push([nr, nc])
          // en passant
          if (state?.enPassant && state.enPassant[0] === nr && state.enPassant[1] === nc)
            moves.push([nr, nc])
        }
      }
      break
    }
    case 'N':
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])
        addIfValid(r+dr, c+dc)
      break
    case 'B':
      for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]])
        for (let i = 1; i < 8; i++) if (!addIfValid(r+dr*i, c+dc*i)) break
      break
    case 'R':
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]])
        for (let i = 1; i < 8; i++) if (!addIfValid(r+dr*i, c+dc*i)) break
      break
    case 'Q':
      for (const dir of [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]])
        for (let i = 1; i < 8; i++) if (!addIfValid(r+dir[0]*i, c+dir[1]*i)) break
      break
    case 'K':
      for (const [dr, dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]])
        addIfValid(r+dr, c+dc)
      // castling
      if (state?.castling) {
        const row = color === 'w' ? 7 : 0
        if (r === row && c === 4) {
          // Kingside
          if (state.castling[color + 'KR'] && !board[row][5] && !board[row][6] &&
              board[row][7] === color + 'R')
            moves.push([row, 6])
          // Queenside
          if (state.castling[color + 'QR'] && !board[row][3] && !board[row][2] && !board[row][1] &&
              board[row][0] === color + 'R')
            moves.push([row, 2])
        }
      }
      break
  }
  return moves
}

export function findKing(board, color) {
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if (board[r][c] === color + 'K') return [r, c]
  return null
}

export function isSquareAttacked(board, r, c, byColor) {
  // Check if any piece of byColor attacks [r,c]
  for (let pr = 0; pr < 8; pr++) {
    for (let pc = 0; pc < 8; pc++) {
      const p = board[pr][pc]
      if (p && getColor(p) === byColor) {
        const ms = getPseudoMoves(board, pr, pc, null)
        if (ms.some(([mr, mc]) => mr === r && mc === c)) return true
      }
    }
  }
  return false
}

export function isInCheck(board, color) {
  const king = findKing(board, color)
  if (!king) return false
  return isSquareAttacked(board, king[0], king[1], opponent(color))
}

// Apply a move and return new board (immutable)
export function applyMove(board, fromR, fromC, toR, toC, promotion = null) {
  const newBoard = board.map(row => [...row])
  const piece = newBoard[fromR][fromC]
  const color = getColor(piece)
  const type = getType(piece)

  newBoard[toR][toC] = promotion ? color + promotion : piece
  newBoard[fromR][fromC] = null

  // En passant capture
  if (type === 'P' && fromC !== toC && !board[toR][toC]) {
    newBoard[fromR][toC] = null
  }

  // Castling – move rook too
  if (type === 'K' && Math.abs(toC - fromC) === 2) {
    if (toC === 6) { newBoard[fromR][5] = newBoard[fromR][7]; newBoard[fromR][7] = null }
    if (toC === 2) { newBoard[fromR][3] = newBoard[fromR][0]; newBoard[fromR][0] = null }
  }

  return newBoard
}

// Get all legal moves for a color
export function getLegalMoves(gameState) {
  const { board, turn } = gameState
  const moves = []
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c]
      if (p && getColor(p) === turn) {
        const pseudo = getPseudoMoves(board, r, c, gameState)
        for (const [tr, tc] of pseudo) {
          // Validate castling: king must not pass through check
          const type = getType(p)
          if (type === 'K' && Math.abs(tc - c) === 2) {
            const midC = (c + tc) / 2
            if (isSquareAttacked(board, r, c, opponent(turn))) continue
            if (isSquareAttacked(board, r, midC, opponent(turn))) continue
          }
          const newBoard = applyMove(board, r, c, tr, tc)
          if (!isInCheck(newBoard, turn)) {
            moves.push({ from: [r, c], to: [tr, tc] })
          }
        }
      }
    }
  }
  return moves
}

export function getLegalMovesFrom(gameState, r, c) {
  return getLegalMoves(gameState)
    .filter(m => m.from[0] === r && m.from[1] === c)
    .map(m => m.to)
}

export function isCheckmate(gameState) {
  return getLegalMoves(gameState).length === 0 && isInCheck(gameState.board, gameState.turn)
}

export function isStalemate(gameState) {
  return getLegalMoves(gameState).length === 0 && !isInCheck(gameState.board, gameState.turn)
}

export function is50MoveRule(gameState) {
  return gameState.halfMoves >= 100
}

// Build new game state after a move
export function makeMove(gameState, fromR, fromC, toR, toC, promotion = 'Q') {
  const { board, turn, castling, halfMoves, fullMoves, history, capturedWhite, capturedBlack } = gameState
  const piece = board[fromR][fromC]
  const type = getType(piece)
  const captured = board[toR][toC]

  // En passant capture piece
  let epCapture = null
  if (type === 'P' && fromC !== toC && !captured) {
    epCapture = board[fromR][toC]
  }

  // Determine if pawn promotion
  const isPromo = type === 'P' && (toR === 0 || toR === 7)
  const finalPromo = isPromo ? promotion : null

  const newBoard = applyMove(board, fromR, fromC, toR, toC, finalPromo)

  // Update castling rights
  const newCastling = { ...castling }
  if (piece === 'wK') { newCastling.wKR = false; newCastling.wQR = false }
  if (piece === 'bK') { newCastling.bKR = false; newCastling.bQR = false }
  if (fromR === 7 && fromC === 0) newCastling.wQR = false
  if (fromR === 7 && fromC === 7) newCastling.wKR = false
  if (fromR === 0 && fromC === 0) newCastling.bQR = false
  if (fromR === 0 && fromC === 7) newCastling.bKR = false

  // En passant target
  let newEnPassant = null
  if (type === 'P' && Math.abs(toR - fromR) === 2) {
    newEnPassant = [(fromR + toR) / 2, fromC]
  }

  // Captures
  const newCapW = [...capturedWhite]
  const newCapB = [...capturedBlack]
  if (captured) {
    if (getColor(captured) === 'w') newCapW.push(captured)
    else newCapB.push(captured)
  }
  if (epCapture) {
    if (getColor(epCapture) === 'w') newCapW.push(epCapture)
    else newCapB.push(epCapture)
  }

  // Move notation
  const files = 'abcdefgh'
  const ranks = '87654321'
  const notation = `${files[fromC]}${ranks[fromR]}${files[toC]}${ranks[toR]}${finalPromo || ''}`

  return {
    board: newBoard,
    turn: opponent(turn),
    castling: newCastling,
    enPassant: newEnPassant,
    halfMoves: (type === 'P' || captured) ? 0 : halfMoves + 1,
    fullMoves: turn === 'b' ? fullMoves + 1 : fullMoves,
    history: [...history, { from: [fromR, fromC], to: [toR, toC], piece, captured, notation }],
    capturedWhite: newCapW,
    capturedBlack: newCapB,
  }
}

// ── AI (minimax with alpha-beta) ──────────────────────────────────
const PST = {
  P: [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5,  5, 10, 25, 25, 10,  5,  5],
    [0,  0,  0, 20, 20,  0,  0,  0],
    [5, -5,-10,  0,  0,-10, -5,  5],
    [5, 10, 10,-20,-20, 10, 10,  5],
    [0,  0,  0,  0,  0,  0,  0,  0],
  ],
  N: [
    [-50,-40,-30,-30,-30,-30,-40,-50],
    [-40,-20,  0,  0,  0,  0,-20,-40],
    [-30,  0, 10, 15, 15, 10,  0,-30],
    [-30,  5, 15, 20, 20, 15,  5,-30],
    [-30,  0, 15, 20, 20, 15,  0,-30],
    [-30,  5, 10, 15, 15, 10,  5,-30],
    [-40,-20,  0,  5,  5,  0,-20,-40],
    [-50,-40,-30,-30,-30,-30,-40,-50],
  ],
  B: [
    [-20,-10,-10,-10,-10,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5, 10, 10,  5,  0,-10],
    [-10,  5,  5, 10, 10,  5,  5,-10],
    [-10,  0, 10, 10, 10, 10,  0,-10],
    [-10, 10, 10, 10, 10, 10, 10,-10],
    [-10,  5,  0,  0,  0,  0,  5,-10],
    [-20,-10,-10,-10,-10,-10,-10,-20],
  ],
  R: [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [5, 10, 10, 10, 10, 10, 10,  5],
    [-5, 0,  0,  0,  0,  0,  0, -5],
    [-5, 0,  0,  0,  0,  0,  0, -5],
    [-5, 0,  0,  0,  0,  0,  0, -5],
    [-5, 0,  0,  0,  0,  0,  0, -5],
    [-5, 0,  0,  0,  0,  0,  0, -5],
    [0,  0,  0,  5,  5,  0,  0,  0],
  ],
  Q: [
    [-20,-10,-10, -5, -5,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5,  5,  5,  5,  0,-10],
    [-5,   0,  5,  5,  5,  5,  0, -5],
    [0,    0,  5,  5,  5,  5,  0, -5],
    [-10,  5,  5,  5,  5,  5,  0,-10],
    [-10,  0,  5,  0,  0,  0,  0,-10],
    [-20,-10,-10, -5, -5,-10,-10,-20],
  ],
  K: [
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-20,-30,-30,-40,-40,-30,-30,-20],
    [-10,-20,-20,-20,-20,-20,-20,-10],
    [20,  20,  0,  0,  0,  0, 20, 20],
    [20,  30, 10,  0,  0, 10, 30, 20],
  ],
}

function evalBoard(board) {
  let score = 0
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c]
      if (!p) continue
      const color = getColor(p)
      const type = getType(p)
      const val = (PIECE_VALUES[type] || 0) * 100
      const pstRow = color === 'w' ? r : 7 - r
      const pst = PST[type] ? PST[type][pstRow][c] : 0
      score += color === 'w' ? (val + pst) : -(val + pst)
    }
  }
  return score
}

function minimax(gameState, depth, alpha, beta, maximizing) {
  const legal = getLegalMoves(gameState)
  if (depth === 0 || legal.length === 0) {
    if (legal.length === 0) {
      if (isInCheck(gameState.board, gameState.turn)) {
        return maximizing ? -100000 + (4 - depth) * 100 : 100000 - (4 - depth) * 100
      }
      return 0 // stalemate
    }
    return evalBoard(gameState.board)
  }

  if (maximizing) {
    let best = -Infinity
    for (const m of legal) {
      const next = makeMove(gameState, m.from[0], m.from[1], m.to[0], m.to[1])
      best = Math.max(best, minimax(next, depth - 1, alpha, beta, false))
      alpha = Math.max(alpha, best)
      if (beta <= alpha) break
    }
    return best
  } else {
    let best = Infinity
    for (const m of legal) {
      const next = makeMove(gameState, m.from[0], m.from[1], m.to[0], m.to[1])
      best = Math.min(best, minimax(next, depth - 1, alpha, beta, true))
      beta = Math.min(beta, best)
      if (beta <= alpha) break
    }
    return best
  }
}

export function getBotMove(gameState, level = 3) {
  const depth = Math.max(1, Math.min(level, 4))
  const legal = getLegalMoves(gameState)
  if (legal.length === 0) return null

  let bestMove = null
  let bestScore = gameState.turn === 'b' ? Infinity : -Infinity

  for (const m of legal) {
    const next = makeMove(gameState, m.from[0], m.from[1], m.to[0], m.to[1])
    const score = minimax(next, depth - 1, -Infinity, Infinity, gameState.turn === 'b')
    if (gameState.turn === 'b' ? score < bestScore : score > bestScore) {
      bestScore = score
      bestMove = m
    }
  }
  return bestMove
}

export function getBotLevel(rating) {
  if (rating < 900) return 1
  if (rating < 1200) return 2
  if (rating < 1600) return 3
  return 4
}
