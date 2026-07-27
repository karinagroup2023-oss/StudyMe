import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import DashboardTab from './tabs/DashboardTab'
import LeadsTab from './tabs/LeadsTab'
import RefsTab from './tabs/RefsTab'
import SiteTab from './tabs/SiteTab'

const TABS = [
  { key: 'dash', label: 'Панель' },
  { key: 'leads', label: 'Заявки' },
  { key: 'refs', label: 'Ссылки' },
  { key: 'site', label: 'Сайт' },
]

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function go(e) {
    e.preventDefault()
    setBusy(true); setMsg('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setMsg('Не получилось войти: ' + error.message)
    setBusy(false)
  }

  return (
    <div className="login-box">
      <div className="brand" style={{ textAlign: 'center', marginBottom: 14 }}>Study<b>Me</b> · Админка</div>
      <div className="panel">
        <h3>Вход</h3>
        {msg && <div className="err">{msg}</div>}
        <form onSubmit={go}>
          <div className="field">
            <label>E-mail</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoFocus />
          </div>
          <div className="field">
            <label>Пароль</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <button className="btn" disabled={busy} style={{ width: '100%' }}>{busy ? '…' : 'Войти'}</button>
        </form>
        <p className="note">Доступ — по аккаунту администратора. Заявки видны только после входа.</p>
      </div>
    </div>
  )
}

export default function AdminPage() {
  const [session, setSession] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(undefined)
  const [tab, setTab] = useState('dash')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) { setIsAdmin(undefined); return }
    // RLS пускает в sm_admins только админов: пустой ответ = нет доступа
    supabase.from('sm_admins').select('email').limit(1)
      .then(({ data }) => setIsAdmin(!!(data && data.length)))
  }, [session])

  if (session === undefined) return <div className="wrap"><div className="loading">Загрузка…</div></div>
  if (!session) return <div className="wrap"><Login /></div>

  if (isAdmin === undefined) return <div className="wrap"><div className="loading">Проверяю доступ…</div></div>
  if (!isAdmin) return (
    <div className="wrap">
      <div className="login-box panel">
        <h3>Нет доступа</h3>
        <p className="note">Аккаунт {session.user.email} не входит в список администраторов.</p>
        <button className="sm" style={{ marginTop: 12 }} onClick={() => supabase.auth.signOut()}>Выйти</button>
      </div>
    </div>
  )

  return (
    <div className="wrap">
      <div className="abar">
        <div className="brand">Study<b>Me</b> · Админка</div>
        <div className="tabs">
          {TABS.map(t => (
            <button key={t.key} className={'tab' + (tab === t.key ? ' on' : '')} onClick={() => setTab(t.key)}>{t.label}</button>
          ))}
        </div>
        <button className="sm" onClick={() => supabase.auth.signOut()}>Выйти</button>
      </div>
      {tab === 'dash' && <DashboardTab />}
      {tab === 'leads' && <LeadsTab />}
      {tab === 'refs' && <RefsTab />}
      {tab === 'site' && <SiteTab />}
    </div>
  )
}
