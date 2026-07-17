import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// конфиг полей для каждой коллекции — один редактор на обе
const COLLECTIONS = {
  sm_countries: {
    title: 'Страны для обучения',
    hint: 'Эти карточки показываются в разделе «География» и в списке стран формы заявки.',
    fields: [
      { key: 'flag', label: 'Флаг (эмодзи)', w: 'half' },
      { key: 'name', label: 'Страна', w: 'half' },
      { key: 'info', label: 'Описание', w: 'full' },
      { key: 'tag', label: 'Метка (Бесплатно, Стипендия…)', w: 'half' },
      { key: 'sort', label: 'Порядок (число)', w: 'half', num: true },
    ],
    rowName: r => `${r.flag} ${r.name}`,
    rowMeta: r => r.info,
  },
  sm_camps: {
    title: 'Языковые лагеря',
    hint: 'Карточки раздела «Языковые лагеря». Скрытые не показываются на сайте, но остаются здесь.',
    fields: [
      { key: 'title', label: 'Название (Город, Страна)', w: 'half' },
      { key: 'label', label: 'Подпись на картинке', w: 'half' },
      { key: 'body', label: 'Описание', w: 'full' },
      { key: 'lang_tag', label: 'Язык (тег)', w: 'half' },
      { key: 'season_tag', label: 'Сезон (тег)', w: 'half' },
      { key: 'age', label: 'Возраст (12-17 лет)', w: 'half' },
      { key: 'duration', label: 'Длительность (2 недели)', w: 'half' },
      { key: 'color', label: 'Цвет картинки (#1a3a5c)', w: 'half' },
      { key: 'sort', label: 'Порядок (число)', w: 'half', num: true },
    ],
    rowName: r => r.title,
    rowMeta: r => [r.lang_tag, r.season_tag, r.age, r.duration].filter(Boolean).join(' · '),
  },
}

function Editor({ table, cfg, row, onDone }) {
  const [form, setForm] = useState(() => {
    const f = {}
    for (const fl of cfg.fields) f[fl.key] = row ? row[fl.key] : (fl.num ? 99 : '')
    return f
  })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(e) {
    e.preventDefault()
    setBusy(true); setErr('')
    const patch = { ...form }
    for (const fl of cfg.fields) if (fl.num) patch[fl.key] = parseInt(patch[fl.key], 10) || 0
    const q = row
      ? supabase.from(table).update(patch).eq('id', row.id)
      : supabase.from(table).insert(patch)
    const { error } = await q
    setBusy(false)
    if (error) { setErr(error.message); return }
    onDone(true)
  }

  return (
    <form className="form-grid" onSubmit={save} style={{ marginTop: 10 }}>
      {err && <div className="err full">{err}</div>}
      {cfg.fields.map(fl => (
        <div className={'field' + (fl.w === 'full' ? ' full' : '')} key={fl.key}>
          <label>{fl.label}</label>
          <input value={form[fl.key]} onChange={e => setForm({ ...form, [fl.key]: e.target.value })} />
        </div>
      ))}
      <div className="full" style={{ display: 'flex', gap: 8 }}>
        <button className="btn" disabled={busy}>{busy ? '…' : row ? 'Сохранить' : 'Добавить'}</button>
        <button className="sm" type="button" onClick={() => onDone(false)}>Отмена</button>
      </div>
    </form>
  )
}

function Collection({ table }) {
  const cfg = COLLECTIONS[table]
  const [rows, setRows] = useState(null)
  const [editing, setEditing] = useState(null) // id | 'new' | null

  const load = () => supabase.from(table).select('*').order('sort').then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [])

  async function toggle(r) {
    await supabase.from(table).update({ visible: !r.visible }).eq('id', r.id)
    load()
  }

  async function remove(r) {
    if (!window.confirm(`Удалить «${cfg.rowName(r)}» насовсем? Если нужно просто убрать с сайта — лучше «Скрыть».`)) return
    await supabase.from(table).delete().eq('id', r.id)
    load()
  }

  if (!rows) return <div className="loading">Загружаю…</div>

  return (
    <div className="panel">
      <h3>{cfg.title}</h3>
      <p className="note" style={{ marginTop: 0 }}>{cfg.hint}</p>
      {rows.map(r => (
        <div key={r.id}>
          <div className="row" style={r.visible ? {} : { opacity: 0.5 }}>
            <div className="rmain">
              <div className="rname">{cfg.rowName(r)} {!r.visible && <span className="badge">скрыто</span>}</div>
              <div className="rmeta">{cfg.rowMeta(r)}</div>
            </div>
            <div className="ract">
              <button className="sm" onClick={() => toggle(r)}>{r.visible ? 'Скрыть' : 'Показать'}</button>
              <button className="sm" onClick={() => setEditing(editing === r.id ? null : r.id)}>{editing === r.id ? 'Свернуть' : 'Изменить'}</button>
              <button className="sm warn" onClick={() => remove(r)}>Удалить</button>
            </div>
          </div>
          {editing === r.id && <Editor table={table} cfg={cfg} row={r} onDone={ok => { setEditing(null); if (ok) load() }} />}
        </div>
      ))}
      {editing === 'new'
        ? <Editor table={table} cfg={cfg} row={null} onDone={ok => { setEditing(null); if (ok) load() }} />
        : <button className="btn" style={{ marginTop: 14 }} onClick={() => setEditing('new')}>+ Добавить</button>}
    </div>
  )
}

export default function SiteTab() {
  return (
    <>
      <div className="panel">
        <h3>Контент сайта</h3>
        <p className="note" style={{ marginTop: 0 }}>
          Изменения появляются на сайте сразу после сохранения — обновите страницу сайта, чтобы увидеть.
          «Скрыть» убирает карточку с сайта, не удаляя её.
        </p>
      </div>
      <Collection table="sm_countries" />
      <Collection table="sm_camps" />
    </>
  )
}
