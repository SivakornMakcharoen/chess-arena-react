import { useState } from 'react'
import Topbar from '../components/Topbar.jsx'

function generateRoomCode() {
  return String(Math.floor(1000 + Math.random() * 9000))
}

export default function CustomPage({ state, dispatch, logout }) {
  const [view, setView] = useState('menu')  // 'menu' | 'waiting' | 'join'
  const [roomCode, setRoomCode] = useState('')
  const [joinInput, setJoinInput] = useState('')
  const [joinError, setJoinError] = useState('')
  const [copied, setCopied] = useState(false)

  function handleBuild() {
    const code = generateRoomCode()
    setRoomCode(code)
    setView('waiting')
  }

  function copyCode() {
    navigator.clipboard.writeText(roomCode).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  function handleJoin() {
    if (joinInput.length !== 4) {
      setJoinError('ไม่พบห้องนี้ หรือห้องเต็มแล้ว')
      return
    }
    // In a real implementation, verify room via backend/Firebase
    alert(`เข้าร่วมห้อง ${joinInput} — ต้องเชื่อมต่อ Realtime DB เพื่อใช้งานจริง`)
  }

  return (
    <div className="page">
      <Topbar
        player={state.player1}
        onBack={() => dispatch({ type: 'SET_PAGE', payload: 'menu' })}
        onLogout={logout}
      />

      {view === 'waiting' && (
        <div className="waiting-overlay">
          <div className="waiting-box">
            <div style={{ fontSize: 32, marginBottom: 8 }}>🔗</div>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>รหัสห้องของคุณ</div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>
              แชร์รหัสนี้ให้เพื่อนกด Join
            </div>
            <div className="room-code-display">{roomCode}</div>
            <button className="copy-btn" onClick={copyCode}>
              {copied ? '✓ คัดลอกแล้ว' : 'คัดลอกรหัส'}
            </button>
            <div style={{ marginTop: 20, color: 'var(--muted)', fontSize: 13 }}>รอเพื่อนเข้าร่วม...</div>
            <div className="spinner" />
            <button
              className="btn btn-outline btn-sm"
              style={{ marginTop: 12 }}
              onClick={() => setView('menu')}
            >
              ยกเลิก
            </button>
          </div>
        </div>
      )}

      <div style={{ paddingTop: 80, textAlign: 'center', padding: '80px 24px 24px' }}>
        <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Custom Game</div>
        <div style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 36 }}>
          เล่นกับเพื่อนออนไลน์ พร้อมแชทแบบ Realtime
        </div>
      </div>

      <div className="hint-grid" style={{ maxWidth: 560 }}>
        <div className="hint-card" onClick={handleBuild}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🔨</div>
          <div className="hint-card-title">Build</div>
          <div className="hint-card-desc">สร้างห้องใหม่ รับรหัสห้อง<br />แล้วแชร์ให้เพื่อน</div>
        </div>
        <div className="hint-card" onClick={() => setView('join')}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🔑</div>
          <div className="hint-card-title">Join</div>
          <div className="hint-card-desc">ใส่รหัสห้องของเพื่อน<br />เพื่อเข้าร่วมเกม</div>
        </div>
      </div>

      {view === 'join' && (
        <div style={{ marginTop: 24, maxWidth: 400, padding: '0 24px', margin: '24px auto 0' }}>
          <div className="info-card" style={{ borderRadius: 16, padding: 24 }}>
            <h4 style={{ marginBottom: 16, textAlign: 'center', fontSize: 16, color: 'var(--text)' }}>
              ใส่รหัสห้อง
            </h4>
            <input
              type="text"
              value={joinInput}
              onChange={e => setJoinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="X X X X"
              maxLength={4}
              style={{
                textAlign: 'center', fontSize: 28, fontWeight: 800,
                letterSpacing: 8, width: '100%', padding: '12px 14px',
                background: 'var(--card2)', border: '1.5px solid var(--border)',
                borderRadius: 10, color: 'var(--text)', outline: 'none', marginBottom: 8,
              }}
            />
            {joinError && <div className="error-msg" style={{ marginBottom: 12 }}>{joinError}</div>}
            <button className="btn" onClick={handleJoin}>เข้าร่วม</button>
          </div>
        </div>
      )}
    </div>
  )
}
