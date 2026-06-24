import { useReducer } from 'react'
import LoginPage from './pages/LoginPage.jsx'
import MenuPage from './pages/MenuPage.jsx'
import HintPage from './pages/HintPage.jsx'
import LoginP2Page from './pages/LoginP2Page.jsx'
import BoardPage from './pages/BoardPage.jsx'
import RankingPage from './pages/RankingPage.jsx'
import CustomPage from './pages/CustomPage.jsx'

// ── Initial State ──────────────────────────────────────────────
const initialState = {
  page: 'login',           // 'login' | 'menu' | 'hint' | 'login-p2' | 'board' | 'ranking' | 'custom'
  player1: null,           // { email, nick, rating }
  player2: null,
  gameMode: null,          // '1p' | '2p' | 'whiteboard' | 'custom'
  hintMode: true,
  botLevel: 3,
}

// ── Reducer ──────────────────────────────────────────────────────
function appReducer(state, action) {
  switch (action.type) {
    case 'LOGIN_P1':
      return { ...state, player1: action.payload, page: 'menu' }
    case 'LOGIN_P2':
      return { ...state, player2: action.payload, page: 'board' }
    case 'LOGOUT':
      return { ...initialState }
    case 'SET_PAGE':
      return { ...state, page: action.payload }
    case 'SET_GAME_MODE':
      return { ...state, gameMode: action.payload }
    case 'SET_HINT_MODE':
      return { ...state, hintMode: action.payload }
    case 'UPDATE_RATING':
      if (action.payload.player === 1)
        return { ...state, player1: { ...state.player1, rating: action.payload.rating } }
      if (action.payload.player === 2)
        return { ...state, player2: { ...state.player2, rating: action.payload.rating } }
      return state
    default:
      return state
  }
}

// ── App ──────────────────────────────────────────────────────────
export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState)

  const navigate = (page) => dispatch({ type: 'SET_PAGE', payload: page })
  const logout = () => dispatch({ type: 'LOGOUT' })

  const sharedProps = { state, dispatch, navigate, logout }

  switch (state.page) {
    case 'login':
      return <LoginPage {...sharedProps} />
    case 'menu':
      return <MenuPage {...sharedProps} />
    case 'hint':
      return <HintPage {...sharedProps} />
    case 'login-p2':
      return <LoginP2Page {...sharedProps} />
    case 'board':
      return <BoardPage {...sharedProps} />
    case 'ranking':
      return <RankingPage {...sharedProps} />
    case 'custom':
      return <CustomPage {...sharedProps} />
    default:
      return <LoginPage {...sharedProps} />
  }
}
