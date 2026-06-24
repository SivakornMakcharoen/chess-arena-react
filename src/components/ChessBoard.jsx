import { PIECES } from '../engine/chess.js'

const FILES = 'abcdefgh'
const RANKS = '87654321'

export default function ChessBoard({
  gameState,
  selected,
  validMoves,
  onSquareClick,
  flipped = false,
  inCheck = null,
}) {
  const { board } = gameState

  function getSquareClass(r, c) {
    const isLight = (r + c) % 2 === 0
    let cls = `square ${isLight ? 'light' : 'dark'}`
    if (selected && selected[0] === r && selected[1] === c) cls += ' selected'
    if (validMoves?.some(([vr, vc]) => vr === r && vc === c)) {
      cls += board[r][c] ? ' valid-capture' : ' valid-move'
    }
    if (inCheck && inCheck[0] === r && inCheck[1] === c) cls += ' in-check'
    return cls
  }

  const rows = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7]
  const cols = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7]

  return (
    <div className="chessboard">
      {rows.map(r =>
        cols.map(c => {
          const piece = board[r][c]
          const isFirstCol = c === (flipped ? 7 : 0)
          const isLastRow = r === (flipped ? 0 : 7)
          return (
            <div
              key={`${r}-${c}`}
              className={getSquareClass(r, c)}
              onClick={() => onSquareClick(r, c)}
            >
              {isFirstCol && (
                <span className="coord coord-rank">{RANKS[r]}</span>
              )}
              {isLastRow && (
                <span className="coord coord-file">{FILES[c]}</span>
              )}
              {piece && (
                <span className="piece">{PIECES[piece]}</span>
              )}
            </div>
          )
        })
      )}
    </div>
  )
}
