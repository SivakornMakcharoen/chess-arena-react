import { useState } from 'react'
import Topbar from '../components/Topbar.jsx'
import { createOrGetPlayer } from '../utils/storage.js'

export default function LoginP2Page({ state, dispatch, logout }) {
  const [email, setEmail] = useState('')
  const [nick, setNick] = useState('')
  const [errors, setErrors] = useState({})
  const [globalError, setGlobalError] = useState('')

  function validate() {
    const e = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'รูปแบบอีเมลไม่ถูกต้อง'
    if (nick.length < 2 || nick.length > 24) e.nick = 'ชื่อเล่น 2-24 ตัวอักษร'
    if (email === state.player1?.email) e.email = 'ต้องใช้อีเมลที่แตกต่างจาก Player 1'
    return e
  }

  function handleLogin() {
    setGlobalError('')
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    try {
      const player = createOrGetPlayer(email.trim(), nick.trim())
      dispatch({ type: 'LOGIN_P2', payload: player })
    } catch {
      setGlobalError('เกิดข้อผิดพลาด กรุณาลองใหม่')
    }
  }

  return (
    <div className="page">
      <Topbar
        onBack={() => dispatch({ type: 'SET_PAGE', payload: 'hint' })}
        onLogout={logout}
      />
      <div style={{ paddingTop: 80 }}>
        <div className="card">
          <div className="logo">
            <span className="logo-icon">♚</span>
            <div className="logo-title">ผู้เล่น <span>2</span></div>
            <div className="logo-sub">เข้าสู่ระบบ (ฝั่งดำ)</div>
          </div>

          <div className="field">
            <label>อีเมล</label>
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className={errors.email ? 'error' : ''}
              maxLength={120}
            />
            {errors.email && <div className="error-msg">{errors.email}</div>}
          </div>

          <div className="field">
            <label>ชื่อเล่น</label>
            <input
              type="text"
              placeholder="เช่น ChessKing42"
              value={nick}
              onChange={e => setNick(e.target.value)}
              className={errors.nick ? 'error' : ''}
              maxLength={24}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
            {errors.nick && <div className="error-msg">{errors.nick}</div>}
          </div>

          {globalError && <div className="error-msg" style={{ marginBottom: 12 }}>{globalError}</div>}

          <button className="btn" onClick={handleLogin}>เริ่มเล่น</button>

          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--muted)' }}>
            ผู้เล่น 1: <strong>{state.player1?.nick || '-'}</strong>
          </p>
        </div>
      </div>
    </div>
  )
}
