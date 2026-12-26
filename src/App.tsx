import { useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, ClipboardList, GraduationCap, LayoutDashboard, Menu, Sparkles, X } from 'lucide-react'

type View = 'dashboard' | 'week'

const appVersion = import.meta.env.VITE_APP_VERSION || 'v0.0.0'

const lessons = [
  { title: 'Lineare Funktionen', subject: 'Mathematik · Klasse 8', status: 'ready' },
  { title: 'Magnetisches Feld', subject: 'Physik · Klasse 11', status: 'experiment' },
]

function App() {
  const [view, setView] = useState<View>('dashboard')
  const [prompt, setPrompt] = useState('')
  const [feedback, setFeedback] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)

  const startPlanning = () => {
    if (!prompt.trim()) return
    setFeedback('Dein Planungsvorhaben ist vorbereitet. Die KI-Anbindung folgt im nächsten Entwicklungsschritt.')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={event => { event.preventDefault(); setView('dashboard') }} aria-label="LESS MINDLOAD Dashboard">
          <span className="brand-mark">LM</span>
          <span className="brand-name">LESS MINDLOAD <small>TEACH</small></span>
        </a>
        <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Menü öffnen">
          {mobileMenu ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={mobileMenu ? 'main-nav open' : 'main-nav'} aria-label="Hauptnavigation">
          <button className={view === 'dashboard' ? 'nav-link active' : 'nav-link'} onClick={() => { setView('dashboard'); setMobileMenu(false) }}>
            <LayoutDashboard size={17} /> Dashboard
          </button>
          <button className={view === 'week' ? 'nav-link active' : 'nav-link'} onClick={() => { setView('week'); setMobileMenu(false) }}>
            <CalendarDays size={17} /> Wochenansicht
          </button>
        </nav>
        <div className="topbar-user"><span className="version-badge" title="Build-Version dieser veröffentlichten Anwendung">{appVersion}</span><span className="avatar">M</span><span>Mein Bereich</span></div>
      </header>

      {view === 'dashboard' ? (
        <main className="dashboard">
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow">DEIN UNTERRICHTS-COCKPIT</div>
              <h1>Guten Morgen.</h1>
              <p>Dein Unterricht. Deine Planung. Alles an einem Ort.</p>
            </div>
            <div className="hero-decoration" aria-hidden="true"><BookOpen size={94} strokeWidth={0.8} /></div>
          </section>

          <section className="planner-card">
            <div className="planner-heading"><span className="sparkle"><Sparkles size={19} /></span><div><h2>Was möchtest du heute planen?</h2></div></div>
            <div className="prompt-box">
              <textarea value={prompt} onChange={event => { setPrompt(event.target.value); setFeedback('') }} placeholder="Beschreibe dein Vorhaben oder starte eine neue Unterrichtsreihe ..." rows={3} />
              <div className="prompt-actions"><span className="prompt-hint">Dein Vorhaben – der erste Schritt deiner Planung.</span><button className="primary-button" onClick={startPlanning} disabled={!prompt.trim()}>Planung starten <ArrowRight size={17} /></button></div>
            </div>
            {feedback && <p className="planning-feedback" role="status">{feedback}</p>}
          </section>

          <section className="section-block">
            <div className="section-heading"><div><h2>Diese Woche</h2></div><button className="text-button" onClick={() => setView('week')}>Zur Wochenansicht <ArrowRight size={16} /></button></div>
            <div className="stats-grid">
              <article className="stat-card"><div className="stat-icon green"><GraduationCap size={21} /></div><div className="stat-number">8</div><div className="stat-label">Geplante Stunden</div></article>
              <article className="stat-card"><div className="stat-icon amber"><ClipboardList size={21} /></div><div className="stat-number">3</div><div className="stat-label">Vorbereitungen offen</div></article>
            </div>
          </section>

          <section className="section-block upcoming">
            <div className="section-heading"><div><h2>Anstehende Stunden</h2></div><button className="icon-button" aria-label="Wochenansicht öffnen" onClick={() => setView('week')}><ArrowRight size={19} /></button></div>
            <div className="lesson-list">
              {lessons.map(lesson => <article className="lesson-card" key={lesson.title}>
                <div className="lesson-main"><h3>{lesson.title}</h3><p>{lesson.subject}</p></div>
                <span className={lesson.status === 'ready' ? 'status-pill ready' : 'status-pill experiment'}><span />{lesson.status === 'ready' ? 'Material bereit' : 'Experiment vorbereiten'}</span>
                <ArrowRight className="lesson-arrow" size={18} />
              </article>)}
            </div>
          </section>
        </main>
      ) : (
        <main className="week-page">
          <div className="page-intro"><div className="section-kicker">DEINE UNTERRICHTSPLANUNG</div><h1>Wochenansicht</h1><p>Deine nächsten fünf Unterrichtstage auf einen Blick.</p></div>
          <div className="week-toolbar"><button className="outline-button"><CalendarDays size={17} /> Heute</button><span className="muted">Nächste 5 Unterrichtstage</span><button className="outline-button" onClick={() => setView('dashboard')}>Zurück zum Dashboard</button></div>
          <div className="week-empty"><div className="empty-icon"><CalendarDays size={28} /></div><h2>Deine Woche nimmt Gestalt an.</h2><p>Sobald du Kurse, Stundenplan und unterrichtsfreie Tage hinterlegt hast, erscheinen hier deine nächsten fünf Unterrichtstage.</p><button className="primary-button" onClick={() => setView('dashboard')}>Zum Dashboard <ArrowRight size={17} /></button></div>
        </main>
      )}

      <footer className="footer"><span>LESS MINDLOAD · TEACH</span><span>Weniger Verwaltungsaufwand. Mehr Zeit für Unterricht.</span></footer>
    </div>
  )
}

export default App