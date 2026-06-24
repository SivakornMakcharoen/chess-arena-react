import { useReducer, useEffect, useCallback, useState } from 'react'
import Topbar from '../components/Topbar.jsx'
import ChessBoard from '../components/ChessBoard.jsx'
import Modal from '../components/Modal.jsx'
import {
  createInitialState, getLegalMovesFrom, makeMove, isInCheck,
  isCheckmate, isStalemate, is50MoveRule, findKing, getBotMove, getBotLevel,
  getColor, PIECES,
} from '../engine/chess.js'
import { savePlayer, updateRating, recordResult } from '../utils/storage.js'

// ── Game state reducer ───────────────────────────────────────────
function gameReducer(state, action) {
  switch (action.type) {
    case 'RESET':
      return { ...createInitialState(), status: 'playing', over: null }
    case 'APPLY_MOVE': {
      const { from, to, promo } = action
      const next = makeMove(state, from[0], from[1], to[0], to[1], promo || 'Q')
      const check = isInCheck(next.board, next.turn)
      const mate = isCheckmate(next)
      const stale = isStalemate(next)
      const fifty = is50MoveRule(next)
      let over = null
      if (mate) over = { winner: state.turn, reason: 'checkmate' }
      else if (stale || fifty) over = { winner: null, reason: stale ? 'stalemate' : '50-move' }
      return { ...next, status: 'playing', over, inCheck: check }
    }
    case 'SET_OVER':
      return { ...state, over: action.payload }
    default:
      return state
  }
}

// ── ELO calculation ──────────────────────────────────────────────
function calcElo(rA, rB, scoreA, K = 32) {
  const expected = 1 / (1 + 10 ** ((rB - rA) / 400))
  return Math.round(K * (scoreA - expected))
}

// ── BoardPage ────────────────────────────────────────────────────
export default function BoardPage({ state: appState, dispatch: appDispatch, logout }) {
  const { player1, player2, gameMode, hintMode } = appState
  const isBot = gameMode === '1p'
  const is2P = gameMode === '2p'
  const isWhiteBoard = gameMode === 'whiteboard'

  const [game, gameDispatch] = useReducer(gameReducer, null, () => ({
    ...createInitialState(), status: 'playing', over: null, inCheck: false,
  }))

  const [selected, setSelected] = useState(null)
  const [validMoves, setValidMoves] = useState([])
  const [botThinking, setBotThinking] = useState(false)
  const [promoModal, setPromoModal] = useState(null)  // { from, to }
  const [resignModal, setResignModal] = useState(false)
  const [gameoverModal, setGameoverModal] = useState(false)
  const [gameoverInfo, setGameoverInfo] = useState(null)
  const [ratingDelta, setRatingDelta] = useState(null)

  // Who's playing which color
  const whitePlayer = player1  // player1 is always white
  const blackPlayer = is2P ? player2 : (isBot ? { nick: 'Computer', rating: 1000 } : { nick: 'Black', rating: 0 })
  const botLevel = isBot ? getBotLevel(player1?.rating || 800) : 0

  const isPlayerTurn = useCallback(() => {
    if (isWhiteBoard) return true
    if (is2P) return true
    return game.turn === 'w'  // bot is always black in 1P
  }, [game.turn, isWhiteBoard, is2P])

  // ── Bot move ────────────────────────────────────────────────────
  useEffect(() => {
    if (!isBot || game.turn !== 'b' || game.over || botThinking) return
    setBotThinking(true)
    const timeout = setTimeout(() => {
      const move = getBotMove(game, botLevel)
      if (move) {
        gameDispatch({ type: 'APPLY_MOVE', from: move.from, to: move.to })
      }
      setBotThinking(false)
    }, 400 + Math.random() * 400)
    return () => clearTimeout(timeout)
  }, [game, isBot, botLevel, botThinking])

  // ── Game over handler ────────────────────────────────────────────
  useEffect(() => {
    if (!game.over) return
    const { winner, reason } = game.over
    let title = '', sub = '', delta = null

    if (reason === 'checkmate') {
      if (winner === 'w') {
        title = `${whitePlayer?.nick || 'White'} ชนะ! ♔`
        sub = 'Checkmate!'
        if (!isWhiteBoard && player1) {
          const opRating = is2P ? (player2?.rating || 800) : (1000 + botLevel * 200)
          delta = calcElo(player1.rating, opRating, 1)
          const newR = updateRating(player1.email, delta)
          recordResult(player1.email, 'win')
          appDispatch({ type: 'UPDATE_RATING', player: 1, rating: newR })
          if (is2P && player2) {
            const d2 = calcElo(player2.rating, player1.rating, 0)
            updateRating(player2.email, d2)
            recordResult(player2.email, 'loss')
          }
          setRatingDelta({ p1: delta })
        }
      } else {
        title = `${blackPlayer?.nick || 'Black'} ชนะ! ♚`
        sub = 'Checkmate!'
        if (!isWhiteBoard && is2P && player2) {
          const d1 = calcElo(player1.rating, player2.rating, 0)
          const d2 = calcElo(player2.rating, player1.rating, 1)
          updateRating(player1.email, d1)
          updateRating(player2.email, d2)
          recordResult(player1.email, 'loss')
          recordResult(player2.email, 'win')
          setRatingDelta({ p1: d1, p2: d2 })
        } else if (isBot && player1) {
          const opRating = 1000 + botLevel * 200
          const d = calcElo(player1.rating, opRating, 0)
          const newR = updateRating(player1.email, d)
          recordResult(player1.email, 'loss')
          appDispatch({ type: 'UPDATE_RATING', player: 1, rating: newR })
          setRatingDelta({ p1: d })
        }
      }
    } else {
      title = 'เสมอ!'
      sub = reason === 'stalemate' ? 'Stalemate' : 'กฎ 50 การเดิน'
      if (!isWhiteBoard && player1) {
        const opRating = is2P ? (player2?.rating || 800) : (1000 + botLevel * 200)
        const d = calcElo(player1.rating, opRating, 0.5)
        const newR = updateRating(player1.email, d)
        recordResult(player1.email, 'draw')
        appDispatch({ type: 'UPDATE_RATING', player: 1, rating: newR })
        if (is2P && player2) {
          const d2 = calcElo(player2.rating, player1.rating, 0.5)
          updateRating(player2.email, d2)
          recordResult(player2.email, 'draw')
        }
        setRatingDelta({ p1: d })
      }
    }

    setGameoverInfo({ title, sub })
    setGameoverModal(true)
  }, [game.over])

  // ── Square click ────────────────────────────────────────────────
  function handleSquareClick(r, c) {
    if (game.over || botThinking) return
    if (!isPlayerTurn()) return

    const piece = game.board[r][c]
    const myColor = game.turn

    if (selected) {
      const isValidTarget = validMoves.some(([vr, vc]) => vr === r && vc === c)

      if (isValidTarget) {
        // Check pawn promotion
        if (getColor(game.board[selected[0]][selected[1]]) !== null &&
            game.board[selected[0]][selected[1]]?.endsWith('P') &&
            (r === 0 || r === 7)) {
          setPromoModal({ from: selected, to: [r, c] })
          setSelected(null)
          setValidMoves([])
          return
        }
        gameDispatch({ type: 'APPLY_MOVE', from: selected, to: [r, c] })
        setSelected(null)
        setValidMoves([])
      } else if (piece && getColor(piece) === myColor) {
        setSelected([r, c])
        setValidMoves(hintMode ? getLegalMovesFrom(game, r, c) : [])
      } else {
        setSelected(null)
        setValidMoves([])
      }
    } else {
      if (piece && getColor(piece) === myColor) {
        setSelected([r, c])
        setValidMoves(hintMode ? getLegalMovesFrom(game, r, c) : [])
      }
    }
  }

  function handlePromotion(pieceType) {
    if (!promoModal) return
    gameDispatch({ type: 'APPLY_MOVE', from: promoModal.from, to: promoModal.to, promo: pieceType })
    setPromoModal(null)
  }

  function handleResign() {
    if (game.over) return
    const myColor = game.turn
    const winner = myColor === 'w' ? 'b' : 'w'
    gameDispatch({ type: 'SET_OVER', payload: { winner, reason: 'resign' } })
  }

  function playAgain() {
    gameDispatch({ type: 'RESET' })
    setSelected(null)
    setValidMoves([])
    setGameoverModal(false)
    setRatingDelta(null)
  }

  // Find king in check for highlighting
  const checkSquare = game.inCheck ? findKing(game.board, game.turn) : null

  // Move history formatted
  const historyPairs = []
  for (let i = 0; i < game.history.length; i += 2) {
    historyPairs.push({
      num: Math.floor(i / 2) + 1,
      w: game.history[i]?.notation,
      b: game.history[i + 1]?.notation,
    })
  }

  const wCap = game.capturedBlack  // white captured from black
  const bCap = game.capturedWhite  // black captured from white

  return (
    <div className="page">
      <Topbar
        player={player1}
        onLogout={logout}
        right={
          <button className="btn btn-outline btn-sm" onClick={() => setResignModal(true)}>
            ยอมแพ้
          </button>
        }
      />

      <div className="game-layout">
        {/* Board */}
        <div className="board-wrap">
          <ChessBoard
            gameState={game}
            selected={selected}
            validMoves={validMoves}
            onSquareClick={handleSquareClick}
            inCheck={checkSquare}
          />
        </div>

        {/* Sidebar */}
        <div className="sidebar">
          {/* Players */}
          <div className="info-card">
            <h4>ผู้เล่น</h4>
            <div className={`player-row${game.turn === 'b' && !game.over ? ' active' : ''}`}>
              <div className="avatar" style={{ background: '#374151' }}>♚</div>
              <div>
                <div className="player-row-name">{blackPlayer?.nick || 'Black'}</div>
                <div className="player-row-rating">Rating: {blackPlayer?.rating ?? '-'}</div>
              </div>
            </div>
            <div className={`player-row${game.turn === 'w' && !game.over ? ' active' : ''}`}>
              <div className="avatar">♔</div>
              <div>
                <div className="player-row-name">{whitePlayer?.nick || 'White'}</div>
                <div className="player-row-rating">Rating: {whitePlayer?.rating ?? '-'}</div>
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="info-card">
            <div className="status-bar">
              {game.over
                ? game.over.reason === 'resign' ? 'จบเกม - ยอมแพ้' : 'จบเกม'
                : game.turn === 'w' ? `${whitePlayer?.nick || 'White'} เดิน` : `${blackPlayer?.nick || 'Black'} เดิน`
              }
            </div>
            {botThinking && (
              <div className="bot-think visible">
                <span>Thinking</span>
                <span>
                  <span className="think-dot">.</span>
                  <span className="think-dot">.</span>
                  <span className="think-dot">.</span>
                </span>
              </div>
            )}
            {game.inCheck && !game.over && (
              <div className="warning-banner visible">⚠️ Check!</div>
            )}
          </div>

          {/* Captured */}
          <div className="info-card">
            <h4>หมากที่จับได้</h4>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 4 }}>⬜:</div>
            <div className="captured-row">{wCap.map((p, i) => <span key={i}>{PIECES[p]}</span>)}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', margin: '8px 0 4px' }}>⬛:</div>
            <div className="captured-row">{bCap.map((p, i) => <span key={i}>{PIECES[p]}</span>)}</div>
          </div>

          {/* History */}
          <div className="info-card">
            <h4>History</h4>
            <div className="move-list">
              {historyPairs.map(({ num, w, b }) => (
                <>
                  <span key={`n${num}`} className="move-num">{num}.</span>
                  <span key={`w${num}`} className="move-w">{w || ''}</span>
                  <span key={`b${num}`} className="move-b">{b || ''}</span>
                </>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Promotion Modal */}
      <Modal show={!!promoModal}>
        <h3>เลื่อนขั้นเบี้ย</h3>
        <p>เลือกหมากที่ต้องการเปลี่ยนเป็น</p>
        <div className="promo-grid">
          {(['Q', 'R', 'B', 'N']).map(t => {
            const color = game.turn === 'w' ? 'w' : 'b'
            return (
              <div key={t} className="promo-btn" onClick={() => handlePromotion(t)}>
                {PIECES[color + t]}
              </div>
            )
          })}
        </div>
      </Modal>

      {/* Resign Modal */}
      <Modal show={resignModal}>
        <h3>ยืนยันการยอมแพ้?</h3>
        <p>คุณแน่ใจหรือไม่ที่จะยอมแพ้ในเกมนี้?</p>
        <div className="modal-btns" style={{ marginTop: 20 }}>
          <button className="btn btn-danger" onClick={() => { setResignModal(false); handleResign() }}>
            ยืนยัน ยอมแพ้
          </button>
          <button className="btn btn-outline" onClick={() => setResignModal(false)}>ยกเลิก</button>
        </div>
      </Modal>

      {/* Game Over Modal */}
      <Modal show={gameoverModal}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>♟</div>
        <h3>{gameoverInfo?.title}</h3>
        <p>{gameoverInfo?.sub}</p>
        {ratingDelta && (
          <div style={{ margin: '16px 0', fontSize: 20, fontWeight: 800, color: ratingDelta.p1 >= 0 ? '#10b981' : '#ef4444' }}>
            {ratingDelta.p1 >= 0 ? '+' : ''}{ratingDelta.p1} Rating
          </div>
        )}
        <div className="modal-btns">
          <button className="btn" onClick={playAgain}>เล่นอีกครั้ง</button>
          <button className="btn btn-outline" onClick={() => { setGameoverModal(false); appDispatch({ type: 'SET_PAGE', payload: 'menu' }) }}>
            เมนูหลัก
          </button>
        </div>
      </Modal>
    </div>
  )
}
