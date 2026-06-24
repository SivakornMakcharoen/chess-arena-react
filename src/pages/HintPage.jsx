import Topbar from '../components/Topbar.jsx'

export default function HintPage({ state, dispatch, logout }) {
  const { gameMode } = state

  function setHint(hint) {
    dispatch({ type: 'SET_HINT_MODE', payload: hint })
    if (gameMode === '2p') {
      dispatch({ type: 'SET_PAGE', payload: 'login-p2' })
    } else {
      dispatch({ type: 'SET_PAGE', payload: 'board' })
    }
  }

  return (
    <div className="page">
      <Topbar
        player={state.player1}
        onBack={() => dispatch({ type: 'SET_PAGE', payload: 'menu' })}
        onLogout={logout}
      />
      <div style={{ paddingTop: 80, textAlign: 'center', paddingBottom: 20, padding: '80px 24px 20px' }}>
        <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>เลือกโหมดการแสดงผล</div>
        <div style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 32 }}>
          คุณต้องการความช่วยเหลือในขณะเล่นหรือไม่?
        </div>
      </div>
      <div className="hint-grid">
        <div className="hint-card" onClick={() => setHint(true)}>
          <div className="hint-card-title">โหมดช่วยเหลือ</div>
          <div className="hint-card-desc">แสดงวิธีเดินของหมากแต่ละตัว<br />และแจ้งเตือนเมื่อโดน Check!</div>
        </div>
        <div className="hint-card" onClick={() => setHint(false)}>
          <div className="hint-card-title">โหมดจริงจัง</div>
          <div className="hint-card-desc">ไม่มีคำใบ้ เล่นเหมือนกระดานจริง<br />แพ้คือแพ้เลย!</div>
        </div>
      </div>
    </div>
  )
}
