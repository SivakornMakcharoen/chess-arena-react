import { useState } from 'react'
import { createOrGetPlayer } from '../utils/storage.js'

export default function LoginPage({ dispatch }) {
  const [email, setEmail] = useState('')
  const [nick, setNick] = useState('')
  const [errors, setErrors] = useState({})
  const [globalError, setGlobalError] = useState('')

  function validate() {
    const e = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'รูปแบบอีเมลไม่ถูกต้อง'
    if (nick.length < 2 || nick.length > 24) e.nick = 'ชื่อเล่น 2-24 ตัวอักษร'
    return e
  }

  function handleLogin() {
    setGlobalError('')
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    try {
      const player = createOrGetPlayer(email.trim(), nick.trim())
      dispatch({ type: 'LOGIN_P1', payload: player })
    } catch (err) {
      setGlobalError('เกิดข้อผิดพลาด กรุณาลองใหม่')
    }
  }

  return (
    <div className="page page-center">
      <div className="card">
        <div className="logo">
          <span className="logo-icon">♟</span>
          <div className="logo-title">Chess <span>Arena</span></div>
          <div className="logo-sub">เข้าสู่ระบบ</div>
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
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
          {errors.email && <div className="error-msg">{errors.email}</div>}
        </div>

        <div className="field">
          <label>ชื่อเล่น</label>
          <input
            type="text"
            placeholder="เช่น GrandMaster99"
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
          ข้อมูลถูกจัดเก็บอย่างปลอดภัย
        </p>
      </div>
    </div>
  )
}
