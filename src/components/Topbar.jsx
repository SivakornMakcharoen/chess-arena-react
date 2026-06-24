export default function Topbar({ player, onLogout, onBack, backLabel = 'ย้อนกลับ', right }) {
  return (
    <div className="topbar">
      <div className="topbar-left">
        <span className="topbar-logo">♟ Chess <span>Arena</span></span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {right}
        {onBack && (
          <button className="btn btn-outline btn-sm" onClick={onBack}>{backLabel}</button>
        )}
        {player && (
          <div className="user-badge">
            <div className="avatar">{player.nick[0].toUpperCase()}</div>
            <div>
              <div className="user-name-small">{player.nick}</div>
              <div className="user-rating-small">Rating: {player.rating}</div>
            </div>
          </div>
        )}
        {onLogout && (
          <button className="btn btn-danger btn-sm" onClick={onLogout}>ออกจากระบบ</button>
        )}
      </div>
    </div>
  )
}
