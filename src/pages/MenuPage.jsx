import Topbar from '../components/Topbar.jsx'

const MENU_ITEMS = [
  { id: '1p',         icon: '♘', title: '1 Player',         desc: 'ความยากจะปรับตาม Rating ของคุณ',           tournament: true },
  { id: '2p',         icon: '♞', title: '2 Players',        desc: 'เล่นกับเพื่อนบนหน้าจอเดียวกัน',           tournament: true },
  { id: 'ranking',    icon: '🏆', title: 'อันดับ & Ranking', desc: 'ดูอันดับผู้เล่นทั้งหมด และ Tier ของคุณ',   tournament: false },
  { id: 'custom',     icon: '♕', title: 'Custom',            desc: 'เล่นกับเพื่อนออนไลน์ พร้อมแชทแบบ Realtime', tournament: true },
  { id: 'whiteboard', icon: '♟', title: 'White Board',      desc: 'กระดานเพียวๆ ไม่มี Rating ไม่ต้อง Login',   tournament: false },
  { id: 'checkers',   icon: '⊕', title: 'Checkers',         desc: 'หมากฮอต',                                  tournament: false },
]

export default function MenuPage({ state, dispatch, logout }) {
  const { player1 } = state

  function handleSelect(id) {
    if (id === 'ranking') {
      dispatch({ type: 'SET_PAGE', payload: 'ranking' })
    } else if (id === 'custom') {
      dispatch({ type: 'SET_PAGE', payload: 'custom' })
    } else if (id === '1p') {
      dispatch({ type: 'SET_GAME_MODE', payload: '1p' })
      dispatch({ type: 'SET_PAGE', payload: 'hint' })
    } else if (id === '2p') {
      dispatch({ type: 'SET_GAME_MODE', payload: '2p' })
      dispatch({ type: 'SET_PAGE', payload: 'hint' })
    } else if (id === 'whiteboard') {
      dispatch({ type: 'SET_GAME_MODE', payload: 'whiteboard' })
      dispatch({ type: 'SET_HINT_MODE', payload: true })
      dispatch({ type: 'SET_PAGE', payload: 'board' })
    } else if (id === 'checkers') {
      window.open('checkers.html', '_blank')
    }
  }

  return (
    <div className="page">
      <Topbar player={player1} onLogout={logout} />
      <div className="menu-grid">
        {MENU_ITEMS.map(item => (
          <div
            key={item.id}
            className={`menu-card${item.tournament ? ' tournament-card' : ''}`}
            onClick={() => handleSelect(item.id)}
          >
            {item.tournament && <div className="tournament-badge">Tournament</div>}
            <span className="menu-card-icon">{item.icon}</span>
            <div className="menu-card-title">{item.title}</div>
            <div className="menu-card-desc">{item.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
