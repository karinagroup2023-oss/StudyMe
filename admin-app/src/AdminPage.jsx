import { useState } from 'react'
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

// демо-режим: простой вход admin/admin, реальная авторизация — в боевой версии
function Login({ onOk }) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')

  function go(e) {
    e.preventDefault()
    if (login.trim() === 'admin' && password === 'admin') {
      localStorage.setItem('sm_admin', '1')
      onOk()
    } else {
      setMsg('Неверный логин или пароль')
    }
  }

  return (
    <div className="login-box">
      <div className="brand" style={{ textAlign: 'center', marginBottom: 14 }}>Study<b>Me</b> · Админка</div>
      <div className="panel">
        <h3>Вход</h3>
        {msg && <div className="err">{msg}</div>}
        <form onSubmit={go}>
          <div className="field">
            <label>Логин</label>
            <input value={login} onChange={e => setLogin(e.target.value)} autoFocus />
          </div>
          <div className="field">
            <label>Пароль</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <button className="btn" style={{ width: '100%' }}>Войти</button>
        </form>
      </div>
    </div>
  )
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(() => localStorage.getItem('sm_admin') === '1')
  const [tab, setTab] = useState('dash')

  if (!authed) return <div className="wrap"><Login onOk={() => setAuthed(true)} /></div>

  return (
    <div className="wrap">
      <div className="abar">
        <div className="brand">Study<b>Me</b> · Админка</div>
        <div className="tabs">
          {TABS.map(t => (
            <button key={t.key} className={'tab' + (tab === t.key ? ' on' : '')} onClick={() => setTab(t.key)}>{t.label}</button>
          ))}
        </div>
        <button className="sm" onClick={() => { localStorage.removeItem('sm_admin'); setAuthed(false) }}>Выйти</button>
      </div>
      {tab === 'dash' && <DashboardTab />}
      {tab === 'leads' && <LeadsTab />}
      {tab === 'refs' && <RefsTab />}
      {tab === 'site' && <SiteTab />}
    </div>
  )
}
