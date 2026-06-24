import Topbar from '../components/Topbar.jsx'
import { getAllPlayers, getTier } from '../utils/storage.js'

export default function RankingPage({ state, dispatch, logout }) {
  const players = getAllPlayers()
  const myEmail = state.player1?.email

  return (
    <div className="page">
      <Topbar
        player={state.player1}
        onBack={() => dispatch({ type: 'SET_PAGE', payload: 'menu' })}
        onLogout={logout}
      />
      <div className="ranking-wrap">
        <div className="rank-title">🏆 Leaderboard</div>
        <div className="rank-sub">อันดับผู้เล่นทั้งหมดใน Chess Arena</div>

        {state.player1 && (() => {
          const tier = getTier(state.player1.rating)
          return (
            <div className="my-tier-card">
              <div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>Tier ของคุณ</div>
                <div style={{ fontSize: 22, fontWeight: 900 }}>{tier.icon} {tier.name}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>{state.player1.nick}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--primary)' }}>
                  {state.player1.rating}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Rating</div>
              </div>
            </div>
          )
        })()}

        {players.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--muted)', padding: 40 }}>
            ยังไม่มีผู้เล่น
          </div>
        ) : (
          players.map((p, i) => {
            const tier = getTier(p.rating)
            const posClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''
            return (
              <div key={p.email} className={`rank-item${p.email === myEmail ? ' me' : ''}`}>
                <div className={`rank-pos ${posClass}`}>
                  {i < 3 ? ['🥇','🥈','🥉'][i] : i + 1}
                </div>
                <div className="avatar" style={{ fontSize: 14 }}>
                  {p.nick[0].toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="rank-name">{p.nick} {p.email === myEmail ? '(คุณ)' : ''}</div>
                  <div className="rank-tier">{tier.icon} {tier.name} · W{p.wins||0} L{p.losses||0} D{p.draws||0}</div>
                </div>
                <div className="rank-rating">{p.rating}</div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
